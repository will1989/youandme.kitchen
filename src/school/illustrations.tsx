export function WokIllustration() {
  return (
    <svg
      className="wok-illo"
      viewBox="0 0 580 540"
      role="img"
      aria-labelledby="wok-illo-title wok-illo-desc"
    >
      <title id="wok-illo-title">A wok over a bright flame, tossing tomatoes and greens</title>
      <desc id="wok-illo-desc">
        An illustrated black wok with a wooden handle, steam rising and vegetables dancing above the rim.
      </desc>
      <circle className="illo-halo" cx="292" cy="268" r="196" />
      <circle className="illo-ring" cx="292" cy="268" r="219" />
      <circle className="illo-sun" cx="410" cy="128" r="50" />

      <g className="illo-steam">
        <path d="M214 242c-24-37 22-56 1-101" />
        <path d="M276 224c-18-34 20-56-1-88" />
        <path d="M338 242c-18-31 18-55 2-85" />
      </g>

      <g className="illo-toss">
        <g transform="translate(180 180) rotate(-14)">
          <circle className="illo-tomato" r="32" />
          <path className="illo-leaf" d="M-2-30c7 7 11 13 13 22-3-4-9-7-17-7 4-4 5-9 4-15Zm4-1c11 0 21 5 27 14-10-2-17 0-24 5 1-5-1-11-3-19Zm-10 1c-11 2-19 8-24 18 8-3 16-3 23 0-1-7 0-12 1-18Z" />
        </g>
        <g transform="translate(320 144) rotate(18)">
          <ellipse className="illo-egg" rx="23" ry="31" />
          <circle className="illo-yolk" cx="-5" cy="-2" r="12" />
        </g>
        <g transform="translate(436 200) rotate(12)">
          <path className="illo-broccoli" d="M-30 2c-11-12-2-28 10-25 2-15 24-20 32-6 15-6 28 11 19 25 9 11-4 27-18 22-7 9-11 24-11 24l-8-1s1-16-2-24c-9 2-18-4-22-15Z" />
          <path className="illo-stem" d="M12 37c-2-8-2-19 1-25l8 2c-2 7-2 17 0 23Z" />
        </g>
        <g transform="translate(258 104) rotate(-28)">
          <path className="illo-pepper" d="M-26 2c0-12 12-20 24-15 8-8 25-8 31 6 3 5 4 12 2 18-8-3-17-4-27-3-11 1-21 0-30-6Z" />
          <path className="illo-stem" d="M25-7c2-8 7-12 12-12" />
        </g>
        <g transform="translate(110 244) rotate(28)">
          <path className="illo-scallion" d="M-25 0c11-12 22-16 35-13" />
          <path className="illo-scallion" d="M-9 13c9-11 19-16 31-16" />
        </g>
        <circle className="illo-speck" cx="236" cy="176" r="3.5" />
        <circle className="illo-speck" cx="395" cy="226" r="3" />
        <circle className="illo-speck" cx="150" cy="122" r="3" />
        <circle className="illo-speck" cx="372" cy="108" r="2.5" />
        <circle className="illo-speck" cx="138" cy="186" r="2.3" />
      </g>

      <g className="illo-flames">
        <path className="illo-flame-red" d="M216 442c-28-31-22-61-3-88 2 28 22 30 17 58 13-12 15-30 9-48 26 23 37 53 23 79Z" />
        <path className="illo-flame-gold" d="M282 450c-20-30-9-51 5-78 4 25 24 31 24 53 11-9 16-22 14-36 24 23 21 50 1 68Z" />
        <path className="illo-flame-red" d="M346 442c-15-25-1-45 8-61 4 18 22 23 20 43 9-4 15-13 16-23 15 22 7 44-9 55Z" />
      </g>

      <g className="illo-wok">
        <path className="illo-handle" d="M450 284 575 225" />
        <path className="illo-handle-grip" d="M528 255 575 225" />
        <path className="illo-wok-body" d="M88 293c4 85 72 141 201 141 127 0 196-56 201-141Z" />
        <ellipse className="illo-wok-rim" cx="289" cy="293" rx="201" ry="35" />
        <ellipse className="illo-wok-inside" cx="289" cy="292" rx="169" ry="23" />
        <path className="illo-wok-shine" d="M122 365c35 36 92 49 157 49" />
        <circle className="illo-rivet" cx="468" cy="281" r="6" />
      </g>

      <g className="illo-sparkles">
        <path d="M80 110c3 13 10 20 23 23-13 3-20 10-23 23-3-13-10-20-23-23 13-3 20-10 23-23Z" />
        <path d="M506 360c2 9 7 14 16 16-9 2-14 7-16 16-2-9-7-14-16-16 9-2 14-7 16-16Z" />
        <path d="M80 408c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12Z" />
      </g>
    </svg>
  )
}

export function TableGlobeIllustration() {
  return (
    <svg
      className="table-globe-illo"
      viewBox="0 0 560 480"
      role="img"
      aria-labelledby="table-globe-title table-globe-desc"
    >
      <title id="table-globe-title">A globe above a round table laid for a shared meal</title>
      <desc id="table-globe-desc">
        A globe with a dotted orbit sits above a round table with a steaming bowl, a shared platter and
        chopsticks.
      </desc>
      <circle className="tgl-halo" cx="280" cy="174" r="132" />
      <circle className="tgl-orbit" cx="280" cy="174" r="159" />
      <circle className="tgl-spark" cx="91" cy="92" r="4" />
      <circle className="tgl-spark" cx="488" cy="126" r="5" />
      <circle className="tgl-spark tgl-spark--small" cx="467" cy="298" r="3" />

      <g className="tgl-globe">
        <circle className="tgl-globe-base" cx="280" cy="172" r="98" />
        <g clipPath="url(#tgl-globe-mask)">
          <ellipse className="tgl-globe-line" cx="280" cy="172" rx="73" ry="98" />
          <ellipse className="tgl-globe-line" cx="280" cy="172" rx="42" ry="98" />
          <path className="tgl-globe-line" d="M182 172H378" />
          <path className="tgl-globe-line" d="M192 132Q280 153 368 132" />
          <path className="tgl-globe-line" d="M192 212Q280 191 368 212" />
          <path
            className="tgl-land"
            d="M274 92c15-9 36-7 51 5 8 7 15 10 25 13 9 3 14 11 10 18-4 8-14 9-20 16-5 7-4 17-13 21-11 4-21-5-28-11-7-7-18-6-23-17-5-10 1-19-3-29-1-7-4-12 1-16Z"
          />
          <path
            className="tgl-land tgl-land--jade"
            d="M226 175c8-2 16 4 18 11 2 8-3 14-8 20-6 6-8 16-16 19-8 2-16-4-18-12-2-10 6-17 10-25 3-7 6-11 14-13Z"
          />
          <circle className="tgl-land" cx="350" cy="229" r="12" />
          <circle className="tgl-land tgl-land--jade" cx="348" cy="110" r="5" />
        </g>
        <circle className="tgl-globe-outline" cx="280" cy="172" r="98" />
        <circle className="tgl-pin" cx="347" cy="147" r="5" />
        <circle className="tgl-pin-ring" cx="347" cy="147" r="13" />
        <clipPath id="tgl-globe-mask">
          <circle cx="280" cy="172" r="98" />
        </clipPath>
      </g>

      <ellipse className="tgl-table-shadow" cx="280" cy="452" rx="164" ry="16" />
      <ellipse className="tgl-table-foot" cx="280" cy="446" rx="92" ry="17" />
      <path className="tgl-table-pedestal" d="M259 386 254 438Q280 450 306 438L301 386Z" />
      <path
        className="tgl-table-edge"
        d="M55 367C55 398 156 423 280 423S505 398 505 367V384C505 415 404 440 280 440S55 415 55 384Z"
      />
      <ellipse className="tgl-table-top" cx="280" cy="367" rx="225" ry="56" />
      <ellipse className="tgl-table-inlay" cx="280" cy="367" rx="201" ry="46" />

      <g className="tgl-steam">
        <path d="M137 310c-8-12 8-18 1-31" />
        <path d="M156 302c-8-13 8-21 1-36" />
        <path d="M175 310c-8-12 8-18 1-31" />
      </g>
      <g className="tgl-bowl-group">
        <path className="tgl-bowl-body" d="M107 339h91c-2 26-19 40-46 40s-43-14-45-40Z" />
        <ellipse className="tgl-bowl-rim" cx="152.5" cy="339" rx="45.5" ry="14" />
        <ellipse className="tgl-bowl-broth" cx="152.5" cy="339" rx="36" ry="9" />
        <path className="tgl-bowl-shine" d="M126 355c3 8 9 13 17 17" />
        <circle className="tgl-bowl-dot" cx="140" cy="339" r="2" />
        <circle className="tgl-bowl-dot" cx="161" cy="342" r="1.5" />
        <circle className="tgl-bowl-dot" cx="167" cy="337" r="1.5" />
      </g>
      <g className="tgl-bowl-group tgl-bowl-group--jade">
        <path className="tgl-bowl-body" d="M370 348h73c-2 19-15 30-36.5 30S372 367 370 348Z" />
        <ellipse className="tgl-bowl-rim" cx="406.5" cy="348" rx="36.5" ry="11" />
        <ellipse className="tgl-bowl-broth" cx="406.5" cy="348" rx="28" ry="7" />
        <path className="tgl-bowl-shine" d="M385 361c3 6 7 9 13 12" />
      </g>

      <g className="tgl-platter-group">
        <ellipse className="tgl-platter" cx="282" cy="382" rx="70" ry="21" />
        <ellipse className="tgl-platter-inner" cx="282" cy="381" rx="55" ry="15" />
        <path className="tgl-dumpling" d="M242 381c4-14 19-20 33-12 5 3 8 7 9 12-13 5-29 5-42 0Z" />
        <path className="tgl-dumpling" d="M273 378c5-13 20-18 33-10 5 3 7 6 8 10-12 5-28 5-41 0Z" />
        <path className="tgl-dumpling" d="M298 384c3-11 17-16 29-9 4 2 7 5 8 9-10 4-25 4-37 0Z" />
        <path className="tgl-dumpling-line" d="M250 375l4 7M258 373l4 7M266 373l3 7" />
      </g>

      <g className="tgl-chopsticks">
        <path d="M374 414 488 374" />
        <path d="M378 421 492 381" />
      </g>
    </svg>
  )
}
