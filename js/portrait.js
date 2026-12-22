// Small drawn portraits. p has c (coat), hair and hat.
export function portrait(p){
  const hat={1:'<path d="M17 25q15-9 30 0l3 3H14z" fill="#d8b06a"/><path d="M22 25q1-13 10-13t10 13z" fill="#c99a50"/>',
    2:'<path d="M20 26q0-14 12-14t12 14q-3-6-12-6t-12 6z" fill="'+p.hair+'"/><circle cx="26" cy="21" r="4" fill="#16302f" stroke="#e2b96f" stroke-width="1.6"/><circle cx="38" cy="21" r="4" fill="#16302f" stroke="#e2b96f" stroke-width="1.6"/>',
    3:'<path d="M19 27q0-15 13-15t13 15q-4-4-6-9-8 4-20 9z" fill="'+p.hair+'"/><path d="M23 38q9 11 18 0v5q-9 8-18 0z" fill="'+p.hair+'"/>',
    4:'<path d="M18 24h28l-3-9H21z" fill="#26445f"/><path d="M18 24h28v3H18z" fill="#e2b96f"/>'}[p.hat];
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M0 0h64v64H0z" fill="#214a47"/><path d="M32 64L4 0h12zM32 64L24 0h16zM32 64L48 0h12z" fill="#2b5b56"/><path d="M8 64q2-17 24-17t24 17z" fill="${p.c}"/><path d="M27 40h10v9q-5 5-10 0z" fill="#c08a66"/>${p.hat===1||p.hat===4?`<path d="M20 26q-2 14 2 20l20 0q4-6 2-20z" fill="${p.hair}"/>`:''}<path d="M22 26q0-9 10-9t10 9v6q0 11-10 11t-10-11z" fill="#d9a27c"/><path d="M27 31h2M35 31h2" stroke="#3a2620" stroke-width="2" stroke-linecap="round"/><path d="M29 38q3 1.6 6 0" stroke="#8a4a3a" stroke-width="1.5" fill="none" stroke-linecap="round"/>${hat}<path d="M22 49l10 9 10-9" fill="none" stroke="#e2b96f" stroke-width="1.6"/></svg>`;
}
