(async () => {
  const status = document.querySelector('#status');
  try {
    const encoded = location.hash.slice(1);
    if (!/^[A-Za-z0-9_-]{43}$/.test(encoded)) throw new Error('missing-key');
    const bytes = Uint8Array.from(atob(encoded.replace(/-/g, '+').replace(/_/g, '/') + '='), (c) => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['decrypt']);
    const response = await fetch('ramo.bin');
    if (!response.ok) throw new Error('not-loaded');
    const wrapped = new Uint8Array(await response.arrayBuffer());
    const decoded = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: wrapped.subarray(0, 12) }, key, wrapped.subarray(12));
    const page = new TextDecoder().decode(decoded);
    document.open();
    document.write(page);
    document.close();
  } catch {
    status.textContent = 'Para abrir este ramo, prueba con el enlace completo que te mandaron.';
  }
})();
