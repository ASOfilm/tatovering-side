// Strekmotiver i fine line-stil. Alle tegnet i viewBox 0 0 200 200.
// Brukes både i motivvelgeren og som tekstur på 3D-armen.
export const MOTIFS = [
  {
    id: 'svale',
    name: 'Svale',
    paths: [
      '<circle cx="100" cy="58" r="11"/>',
      '<path d="M100 47 L100 41"/>',
      '<path d="M100 69 C86 80 84 104 100 124 C116 104 114 80 100 69 Z"/>',
      '<path d="M90 84 C70 70 44 44 14 40 C30 58 46 72 60 82 C44 82 32 88 24 98 C50 100 74 98 92 96"/>',
      '<path d="M110 84 C130 70 156 44 186 40 C170 58 154 72 140 82 C156 82 168 88 176 98 C150 100 126 98 108 96"/>',
      '<path d="M30 52 C46 62 58 72 66 80 M170 52 C154 62 142 72 134 80"/>',
      '<path d="M94 120 C86 140 74 160 60 182 C80 168 94 150 100 134 C106 150 120 168 140 182 C126 160 114 140 106 120"/>'
    ]
  },
  {
    id: 'fjell',
    name: 'Fjell',
    paths: [
      '<circle cx="100" cy="100" r="82"/>',
      '<path d="M30 140 L70 85 L88 108 L112 60 L145 112 L158 98 L172 118 L178 140"/>',
      '<path d="M101 76 L112 60 L122 76 L116 72 L110 79 L105 72 Z"/>',
      '<circle cx="146" cy="62" r="12"/>',
      '<path d="M22 140 H178 M48 152 H152 M66 162 H134 M86 172 H114"/>'
    ]
  },
  {
    id: 'rose',
    name: 'Rose',
    paths: [
      '<path d="M100 70 C88 70 84 82 92 88 C100 94 112 86 108 76"/>',
      '<path d="M82 80 C78 64 96 52 112 58 C126 64 128 84 116 94"/>',
      '<path d="M74 86 C70 104 86 118 104 116 C122 114 134 100 130 82"/>',
      '<path d="M70 84 C58 70 66 46 90 42 C106 40 118 44 126 54 C138 52 142 70 130 82"/>',
      '<path d="M70 84 C66 104 74 126 96 134 C116 140 132 124 134 100"/>',
      '<path d="M106 134 C108 150 104 166 96 184"/>',
      '<path d="M103 154 C88 144 70 146 58 158 C74 166 90 164 103 154 Z M103 154 C88 154 74 156 58 158"/>',
      '<path d="M99 170 C114 160 132 162 144 172 C128 180 112 180 99 170 Z M99 170 C114 170 130 171 144 172"/>'
    ]
  },
  {
    id: 'maane',
    name: 'Måne',
    paths: [
      '<path d="M122 30 A72 72 0 1 0 122 170 A60 60 0 0 1 122 30 Z"/>',
      '<path d="M150 58 V78 M140 68 H160"/>',
      '<path d="M164 110 V122 M158 116 H170"/>',
      '<circle cx="140" cy="140" r="2.4" class="fill"/>',
      '<circle cx="168" cy="88" r="1.8" class="fill"/>',
      '<circle cx="132" cy="96" r="1.6" class="fill"/>'
    ]
  }
];

export function motifSVG(motif, color, strokeWidth = 2.2) {
  const inner = motif.paths.join('').replace(/class="fill"/g, `fill="${color}" stroke="none"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
}
