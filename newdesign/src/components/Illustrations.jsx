export function HeroIllustration({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 520 640"
      role="img"
      aria-label="Illustration of a woman in a pink dress holding a shopping bag"
    >
      <defs>
        <linearGradient id="heroDress" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D69FB0" />
          <stop offset="0.55" stopColor="#B97C93" />
          <stop offset="1" stopColor="#9A6079" />
        </linearGradient>
        <linearGradient id="heroSkin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FBDCC9" />
          <stop offset="1" stopColor="#F1BFA8" />
        </linearGradient>
        <linearGradient id="heroHair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#55323D" />
          <stop offset="1" stopColor="#33202A" />
        </linearGradient>
      </defs>

      <ellipse cx="260" cy="600" rx="112" ry="16" fill="#D9C3C6" opacity="0.5" />

      <g fill="#C9A9B2" opacity="0.5">
        <path d="M92 144c2 13 6 17 19 19-13 2-17 6-19 19-2-13-6-17-19-19 13-2 17-6 19-19Z" />
        <path d="M426 118c3 16 8 21 24 24-16 3-21 8-24 24-3-16-8-21-24-24 16-3 21-8 24-24Z" />
        <path d="M438 396c2 11 5 14 16 16-11 2-14 5-16 16-2-11-5-14-16-16 11-2 14-5 16-16Z" />
        <path d="M80 420c2 11 5 14 16 16-11 2-14 5-16 16-2-11-5-14-16-16 11-2 14-5 16-16Z" />
      </g>

      <path
        d="M260 48c-39 0-64 27-64 66 0 24 5 42-3 66-7 22-15 43-11 72 13-14 21-34 25-55 7 20 23 34 53 34s46-14 53-34c4 21 12 41 25 55 4-29-4-50-11-72-8-24-3-42-3-66 0-39-25-66-64-66Z"
        fill="url(#heroHair)"
      />

      <g fill="url(#heroSkin)">
        <path d="M241 436c-2 40-4 80-6 118h16l13-118h-23Z" />
        <path d="M279 436c2 40 4 80 6 118h-16l-13-118h23Z" />
        <path d="M232 552h18l2 10c0 6-5 9-13 9-8 0-12-3-12-9l5-10Z" fill="#D94C7D" />
        <path d="M270 552h18l5 10c0 6-4 9-12 9-8 0-13-3-13-9l2-10Z" fill="#D94C7D" />
      </g>

      <g stroke="url(#heroSkin)" strokeWidth="17" strokeLinecap="round" fill="none">
        <path d="M233 188c-17 24-27 66-30 112" />
        <path d="M287 188c17 22 27 58 32 100" />
      </g>
      <g fill="url(#heroSkin)">
        <circle cx="203" cy="303" r="9" />
        <circle cx="320" cy="291" r="9" />
      </g>

      <rect x="252" y="140" width="16" height="30" rx="7" fill="#EFC0AA" />

      <path d="m229 190 9-12h12l-5 18-16-6Z" fill="#B97C93" />
      <path d="m291 190-9-12h-12l5 18 16-6Z" fill="#B97C93" />

      <path
        d="M228 256q32 14 64 0l58 180q-90 30-180 0l58-180Z"
        fill="url(#heroDress)"
      />
      <path
        d="M236 182q24-8 48 0l8 74q-32 14-64 0l8-74Z"
        fill="url(#heroDress)"
      />
      <path d="M236 183q24 17 48 0" fill="none" stroke="#E8CFD6" strokeWidth="3" />
      <g fill="none" stroke="#EAD6DC" strokeWidth="3" opacity="0.5">
        <path d="m247 264-36 168M260 266v170M273 264l36 168" />
      </g>
      <path
        d="M228 254q32 14 64 0"
        fill="none"
        stroke="#8E5A70"
        strokeWidth="4"
      />
      <g fill="#EAD5DC">
        <circle cx="245" cy="254" r="7" />
        <circle cx="275" cy="254" r="7" />
        <circle cx="260" cy="259" r="6" fill="#9A6079" />
        <path d="M260 265q-8 18-16 28 16-6 16-28Zm0 0q8 18 16 28-16-6-16-28Z" fill="#EAD5DC" />
      </g>

      <g fill="#FBF4F2" opacity="0.85">
        <g transform="translate(208 356)">
          <circle cx="0" cy="-7" r="5" /><circle cx="7" cy="0" r="5" />
          <circle cx="0" cy="7" r="5" /><circle cx="-7" cy="0" r="5" />
          <circle cx="0" cy="0" r="3" fill="#D9AEBB" />
        </g>
        <g transform="translate(308 386) scale(0.8)">
          <circle cx="0" cy="-7" r="5" /><circle cx="7" cy="0" r="5" />
          <circle cx="0" cy="7" r="5" /><circle cx="-7" cy="0" r="5" />
          <circle cx="0" cy="0" r="3" fill="#D9AEBB" />
        </g>
        <g transform="translate(262 344) scale(0.65)">
          <circle cx="0" cy="-7" r="5" /><circle cx="7" cy="0" r="5" />
          <circle cx="0" cy="7" r="5" /><circle cx="-7" cy="0" r="5" />
          <circle cx="0" cy="0" r="3" fill="#D9AEBB" />
        </g>
      </g>

      <path
        d="M219 106c-1-35 17-57 43-57 27 0 43 22 41 57-9-20-22-31-43-31-19 0-33 11-41 31Z"
        fill="url(#heroHair)"
      />
      <ellipse cx="260" cy="108" rx="38" ry="46" fill="url(#heroSkin)" />
      <circle cx="222" cy="112" r="6" fill="#EDB9A4" />
      <circle cx="298" cy="112" r="6" fill="#EDB9A4" />
      <g fill="none" stroke="#4A2E36" strokeWidth="3" strokeLinecap="round">
        <path d="M240 107q6-5 12 0M268 107q6-5 12 0" />
        <path d="M252 127q8 8 16 0" stroke="#BE6478" strokeWidth="2.5" />
      </g>
      <g fill="#F093AD" opacity="0.5">
        <ellipse cx="237" cy="120" rx="8" ry="4" />
        <ellipse cx="283" cy="120" rx="8" ry="4" />
      </g>
      <path
        d="M219 106c-1-35 17-57 43-57 27 0 43 22 41 57-9-20-22-31-43-31-19 0-33 11-41 31Z"
        fill="url(#heroHair)"
      />
      <path
        d="M219 104c-8 30-6 58 2 82M301 104c8 30 6 58-2 82"
        fill="none"
        stroke="url(#heroHair)"
        strokeWidth="12"
        strokeLinecap="round"
      />

      <rect x="304" y="292" width="46" height="54" rx="7" fill="#EFE1E1" stroke="#C5A6AE" strokeWidth="2" />
      <path d="M315 293v-9a11 11 0 0 1 22 0v9" fill="none" stroke="#C5A6AE" strokeWidth="3" />
      <g fill="#A96079" transform="translate(327 319)">
        <circle cy="-6" r="4" /><circle cx="6" r="4" />
        <circle cy="6" r="4" /><circle cx="-6" r="4" />
        <circle r="2.5" fill="#F8F1EF" />
      </g>
    </svg>
  )
}

function FlowerMark({ x, y, scale = 1, color = '#FBF4F2' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color} opacity="0.8">
      <circle cy="-6" r="4" /><circle cx="6" r="4" />
      <circle cy="6" r="4" /><circle cx="-6" r="4" />
      <circle r="2.4" fill="#F3AAC3" />
    </g>
  )
}

export function Garment({ type, primary, secondary, accent, className = '' }) {
  const detail = '#F8F1EF'

  return (
    <svg
      className={className}
      viewBox="0 0 240 260"
      role="img"
      aria-label={`${type} outfit illustration`}
    >
      <ellipse cx="120" cy="234" rx="62" ry="7" fill="#E7A8BF" opacity="0.3" />

      {type === 'dress' && (
        <g>
          <g stroke={primary} strokeWidth="7" strokeLinecap="round">
            <path d="M91 52 104 82M149 52 136 82" />
          </g>
          <path d="M104 76q16 10 32 0l8 70q-24 12-48 0l8-70Z" fill={primary} />
          <path d="M96 142q24 12 48 0l34 84q-58 17-116 0l34-84Z" fill={primary} />
          <path d="M104 77q16 14 32 0" fill="none" stroke={detail} strokeWidth="3" />
          <path d="M96 142q24 12 48 0" fill="none" stroke={secondary} strokeWidth="4" />
          <g fill="none" stroke={detail} strokeWidth="2.5" opacity="0.55">
            <path d="m107 150-25 74M120 151v76M133 150l25 74" />
          </g>
          <FlowerMark x={94} y={188} scale={0.85} />
          <FlowerMark x={145} y={203} scale={0.7} />
        </g>
      )}

      {type === 'slip' && (
        <g>
          <g stroke={primary} strokeWidth="5" strokeLinecap="round">
            <path d="M92 48 102 80M148 48 138 80" />
          </g>
          <path d="M102 76q18 22 36 0l8 68q-26 10-52 0l8-68Z" fill={primary} />
          <path d="M94 140q26 12 52 0l32 88q-58 16-116 0l32-88Z" fill={primary} />
          <path d="M102 77q18 22 36 0" fill="none" stroke={detail} strokeWidth="3" />
          <path d="M118 90c-9 40-14 90-8 136" fill="none" stroke={detail} strokeWidth="7" opacity="0.3" />
          <path d="M94 140q26 12 52 0" fill="none" stroke={secondary} strokeWidth="3" />
        </g>
      )}

      {type === 'top' && (
        <g>
          <path
            d="M82 64 106 54q14 16 28 0l24 10 14 36-22 8-6-20v104q-28 10-56 0V88l-6 20-22-8 14-36Z"
            fill={primary}
          />
          <path d="M106 54q14 16 28 0l-14 22-14-22Z" fill={secondary} />
          <g fill={detail}>
            <circle cx="120" cy="104" r="3" /><circle cx="120" cy="126" r="3" />
            <circle cx="120" cy="148" r="3" /><circle cx="120" cy="170" r="3" />
          </g>
          <FlowerMark x={88} y={140} scale={0.7} />
          <path d="M92 190q28 10 56 0" fill="none" stroke={secondary} strokeWidth="3" />
        </g>
      )}

      {type === 'saree' && (
        <g>
          <path d="M88 74q12-10 24-4l6 48H82l6-44Z" fill={secondary} />
          <path d="M106 114q26 10 52 0l20 106q-44 14-92 0l20-106Z" fill={primary} />
          <path d="M152 84q30 28 18 78l-14 60q2-42-12-70l-16-44 24-24Z" fill={accent} />
          <g fill="none" stroke={detail} strokeWidth="2.5" opacity="0.6">
            <path d="m112 122-14 96M124 124l-4 96M138 124l6 96M150 122l14 96" />
          </g>
          <path d="M84 216q38 12 76 0" fill="none" stroke={secondary} strokeWidth="6" />
          <FlowerMark x={162} y={143} scale={0.8} />
          <FlowerMark x={95} y={178} scale={0.65} />
        </g>
      )}

      {type === 'jacket' && (
        <g>
          <path
            d="M76 62 106 52l14 12 14-12 30 10 10 48-20 6-6-20v100q-30 10-60 0V96l-6 20-20-6 10-48Z"
            fill={primary}
          />
          <path d="M106 52 120 100 103 118 90 68l16-6Z" fill={secondary} />
          <path d="M134 52 120 100l17 18 13-50-16-6Z" fill={secondary} />
          <g fill={detail}>
            <circle cx="120" cy="132" r="3.5" /><circle cx="120" cy="156" r="3.5" />
            <circle cx="120" cy="180" r="3.5" />
          </g>
          <path d="M88 204h64" stroke={secondary} strokeWidth="3" />
        </g>
      )}

      {type === 'skirt' && (
        <g>
          <rect x="86" y="72" width="68" height="16" rx="6" fill={secondary} />
          <path d="M88 86q32 12 64 0l22 124q-54 16-108 0l22-124Z" fill={primary} />
          <g fill="none" stroke={detail} strokeWidth="2.5" opacity="0.55">
            <path d="m100 92-14 116M112 94l-6 116M120 94v116M128 94l6 116M140 92l14 116" />
          </g>
          <path d="M68 208q52 16 104 0" fill="none" stroke={secondary} strokeWidth="4" />
          <FlowerMark x={92} y={152} scale={0.7} />
        </g>
      )}

      {type === 'coord' && (
        <g>
          <path d="M86 68 108 58q12 14 24 0l22 10 10 30-20 6-4-16v58q-26 8-52 0V88l-4 16-20-6 10-30Z" fill={primary} />
          <path d="M108 58q12 14 24 0l-12 16-12-16Z" fill={secondary} />
          <path d="M96 146q24 8 48 0l8 82h-20l-12-66-12 66H88l8-82Z" fill={secondary} />
          <path d="M96 146q24 8 48 0" fill="none" stroke={detail} strokeWidth="3" />
          <FlowerMark x={86} y={110} scale={0.6} />
        </g>
      )}

      {type === 'kurta' && (
        <g>
          <path d="M94 62q26 12 52 0l12 30-18 8 4 104q-24 10-48 0l4-104-18-8 12-30Z" fill={primary} />
          <path d="M106 64q14 16 28 0l-14 20-14-20Z" fill={secondary} />
          <path d="M96 92q24 10 48 0" fill="none" stroke={detail} strokeWidth="3" />
          <path d="M151 78q26 34 12 84l-10 46q2-50-14-82l12-48Z" fill={accent} />
          <g fill="none" stroke={detail} strokeWidth="2.5" opacity="0.6">
            <path d="m106 106-8 94M120 108v94M134 106l8 94" />
          </g>
          <FlowerMark x={103} y={146} scale={0.7} />
          <FlowerMark x={137} y={172} scale={0.6} />
          <path d="M96 202q24 10 48 0" fill="none" stroke={secondary} strokeWidth="4" />
        </g>
      )}
    </svg>
  )
}
