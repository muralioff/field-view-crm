import Foundation
import CoreGraphics
import ImageIO

// Finds points along the middle of the beat map's streets, over the whole
// 900 × 780 world. Run by street_points.py, which writes src/street-points.js.
// usage: street_points <map> <spacing in world units>
// prints "x,y" per line, in world units
let a = CommandLine.arguments
let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, nil)!
let img = CGImageSourceCreateImageAtIndex(src, 0, nil)!
let SPACING = Double(a[2])!
let IW = img.width, IH = img.height
let bctx = CGContext(data: nil, width: IW, height: IH, bitsPerComponent: 8, bytesPerRow: IW * 4,
                     space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
bctx.draw(img, in: CGRect(x: 0, y: 0, width: IW, height: IH))
let px = bctx.data!.assumingMemoryBound(to: UInt8.self)

let F = 2
let IMG_PX = 0.375
let WX0 = 14.0, WY0 = 30.0, WX1 = 886.0, WY1 = 770.0   // the world, less a margin for the pin
let SX0 = Int(WX0 / IMG_PX + 1450), SY0 = Int(WY0 / IMG_PX + 290)
let GW = Int((WX1 - WX0) / IMG_PX) / F, GH = Int((WY1 - WY0) / IMG_PX) / F

func isRoad(_ sx: Int, _ sy: Int) -> Bool {
  if sx < 0 || sy < 0 || sx >= IW || sy >= IH { return false }
  let i = (sy * IW + sx) * 4
  let r = Int(px[i]), g = Int(px[i + 1]), b = Int(px[i + 2])
  return abs(r - 202) <= 12 && abs(g - 215) <= 10 && abs(b - 228) <= 10   // road blue-grey
}
var road = [Bool](repeating: false, count: GW * GH)
for y in 0..<GH { for x in 0..<GW {
  var n = 0
  for dy in 0..<F { for dx in 0..<F { if isRoad(SX0 + x * F + dx, SY0 + y * F + dy) { n += 1 } } }
  road[y * GW + x] = n * 2 >= F * F
} }
func morph(_ m: [Bool], _ R: Int, dilate: Bool) -> [Bool] {
  var out = m
  for y in 0..<GH { for x in 0..<GW {
    var v = !dilate
    outer: for dy in -R...R { for dx in -R...R {
      if dx * dx + dy * dy > R * R { continue }
      let xx = x + dx, yy = y + dy
      if xx < 0 || yy < 0 || xx >= GW || yy >= GH { continue }
      if dilate ? m[yy * GW + xx] : !m[yy * GW + xx] { v = dilate; break outer }
    } }
    out[y * GW + x] = v
  } }
  return out
}
road = morph(morph(road, 4, dilate: true), 4, dilate: false)

// distance to the nearest non-road cell: the road's middle is the farthest
var dist = [Int](repeating: Int.max, count: GW * GH)
var q = [Int]()
for i in 0..<(GW * GH) where !road[i] { dist[i] = 0; q.append(i) }
var h = 0
while h < q.count {
  let i = q[h]; h += 1
  let x = i % GW, y = i / GW
  for (dx, dy) in [(1, 0), (-1, 0), (0, 1), (0, -1)] {
    let xx = x + dx, yy = y + dy
    if xx < 0 || yy < 0 || xx >= GW || yy >= GH { continue }
    let j = yy * GW + xx
    if dist[j] > dist[i] + 1 { dist[j] = dist[i] + 1; q.append(j) }
  }
}

// One point per SPACING square: its most central road cell, if it has one
let cellW = SPACING / (IMG_PX * Double(F))
var y0 = 0.0
while y0 < Double(GH) {
  var x0 = 0.0
  while x0 < Double(GW) {
    var best = -1, bd = 2
    for y in Int(y0)..<min(GH, Int(y0 + cellW)) { for x in Int(x0)..<min(GW, Int(x0 + cellW)) {
      let i = y * GW + x
      if road[i] && dist[i] > bd { bd = dist[i]; best = i }
    } }
    if best >= 0 {
      let wx = (Double(SX0) + (Double(best % GW) + 0.5) * Double(F) - 1450) * IMG_PX
      let wy = (Double(SY0) + (Double(best / GW) + 0.5) * Double(F) - 290) * IMG_PX
      print("\(Int(wx.rounded())),\(Int(wy.rounded()))")
    }
    x0 += cellW
  }
  y0 += cellW
}
