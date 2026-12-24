// Pont entre la page et le piano USB. Safari n'a pas la fonction requestMIDIAccess de Chrome :
// l'appli la fournit ici, et PianoMIDI.swift lui transmet les notes. Injecté avant la page.
(() => {
  const inputs = new Map();
  const access = { inputs, outputs: new Map(), sysexEnabled: false, onstatechange: null };
  const ports = list => {
    const ids = new Set(list.map(p => p.id));
    let changed = false;
    for (const [id, p] of inputs) if (!ids.has(id)) { p.state = 'disconnected'; inputs.delete(id); changed = true; }
    for (const p of list) if (!inputs.has(p.id)) {
      inputs.set(p.id, { id: p.id, name: p.name, manufacturer: '', type: 'input', state: 'connected', connection: 'open', onmidimessage: null });
      changed = true;
    }
    if (changed && access.onstatechange) access.onstatechange({ target: access });
  };
  // events : suite d'octets, trois par message
  const midi = (id, events) => {
    const p = inputs.get(id);
    if (!p || !p.onmidimessage) return;
    for (let i = 0; i + 2 < events.length; i += 3) p.onmidimessage({ target: p, data: new Uint8Array(events.slice(i, i + 3)) });
  };
  window.accordApp = { ports, midi };
  navigator.requestMIDIAccess = async () => {
    ports(await window.webkit.messageHandlers.accordMidi.postMessage('ports'));
    return access;
  };
})();
