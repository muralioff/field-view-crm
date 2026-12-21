/* ============================================================
   Map layers — Default ⇄ Satellite

   Shared by Field View (src/field-view-map.js) and Beat Detail
   (src/beat-detail.js). The thumbnail shows the view in use, its picture
   and its name (Default or Satellite); clicking it switches to the other.

   The satellite picture (src/maps/beat-map-satellite.webp) is the same
   ground as the street map (src/maps/beat-map.webp), warped onto its
   grid at half its resolution, so it is drawn into the same rectangle.
   It was captured a little smaller than the street map, so it covers only
   COVER of it (in street-map pixels); a map on Satellite keeps the view
   inside that.
   ============================================================ */
const MapLayers = (() => {
  const THUMBS = {
    map: 'src/maps/layer-thumb-map.png',
    satellite: 'src/maps/layer-thumb-satellite.jpg',
  };

  /* The part of beat-map.webp (5992 × 2670) the satellite picture covers */
  const COVER = { x: 232, y: 0, w: 5264, h: 2414 };

  /* One picture for every map on the page, fetched the first time a map
     asks for Satellite. Callbacks run once it has decoded. */
  let sat = null, satState = 'none';   /* none | loading | ready | failed */
  const waiting = [];
  function satellite(onReady) {
    if (satState === 'ready') return sat;
    if (onReady) waiting.push(onReady);
    if (satState === 'none') {
      satState = 'loading';
      sat = new Image();
      const done = state => { satState = state; waiting.splice(0).forEach(fn => fn(satState)); };
      sat.onload = () => (sat.decode ? sat.decode() : Promise.resolve())
        .catch(() => {}).then(() => done('ready'));
      sat.onerror = () => done('failed');
      sat.src = 'src/maps/beat-map-satellite.webp';
    }
    return null;
  }

  /* button: the thumbnail, carrying .ml-btn-thumb and .ml-btn-name.
     Clicking it switches between the two views; the picture and the name
     on it are the view in use. labels: { map, satellite }. onPick(view)
     switches the map. */
  function attach({ button, view = 'map', labels = { map: 'Default', satellite: 'Satellite' }, onPick }) {
    const thumb = button.querySelector('.ml-btn-thumb');
    const name = button.querySelector('.ml-btn-name');
    const other = v => (v === 'map' ? 'satellite' : 'map');

    /* The thumbnail is the view in use; the tooltip says where a click goes */
    function paint() {
      const next = other(view);
      if (thumb) thumb.src = THUMBS[view];
      if (name) name.textContent = labels[view];
      button.setAttribute('aria-pressed', String(view === 'satellite'));
      const hint = `${labels[view]} · switch to ${labels[next]}`;
      button.setAttribute('aria-label', hint);
      button.title = hint;
    }

    button.addEventListener('click', () => {
      view = other(view);
      paint();
      onPick(view);
    });

    paint();
    return {
      get view() { return view; },
      set(next) { view = next; paint(); },
    };
  }

  return { attach, satellite, COVER, THUMBS };
})();
