/* ASHWOOD - zone data
   Tiles: '#' wall  '.' floor  'D' door  'K' keycard door  'C' code door  'X' exit
*/
(function () {
  var ASH = window.ASH = window.ASH || {};
  var W = 32, H = 24;

  function blank() {
    var g = [];
    for (var y = 0; y < H; y++) {
      var row = [];
      for (var x = 0; x < W; x++) row.push('#');
      g.push(row);
    }
    return g;
  }
  function rect(g, x1, y1, x2, y2, ch) {
    ch = ch || '.';
    for (var y = y1; y <= y2; y++)
      for (var x = x1; x <= x2; x++)
        if (x > 0 && y > 0 && x < W - 1 && y < H - 1) g[y][x] = ch;
  }
  function set(g, x, y, ch) { g[y][x] = ch; }
  function rows(g) { return g.map(function (r) { return r.join(''); }); }

  /* ---------------- LOBBY ---------------- */
  function lobby() {
    var g = blank();
    rect(g, 4, 4, 27, 13);      // main hall
    rect(g, 14, 15, 16, 20);    // south corridor
    rect(g, 18, 16, 23, 20);    // save room
    set(g, 15, 14, 'D');
    set(g, 17, 18, 'D');
    set(g, 15, 3, 'X');
    set(g, 16, 3, 'X');
    return rows(g);
  }

  /* ---------------- EAST WING ---------------- */
  function eastwing() {
    var g = blank();
    rect(g, 3, 5, 8, 13);       // intake rooms
    rect(g, 11, 5, 20, 13);     // ward
    rect(g, 23, 5, 28, 13);     // records
    rect(g, 3, 15, 28, 18);     // corridor
    rect(g, 9, 8, 10, 8);       // intake -> ward
    rect(g, 21, 8, 22, 8);      // ward -> records
    set(g, 5, 14, 'D');
    set(g, 15, 14, 'K');
    set(g, 25, 14, 'D');
    set(g, 2, 16, 'X');
    set(g, 28, 19, 'X');
    return rows(g);
  }

  /* ---------------- GREENHOUSE / TUNNELS ---------------- */
  function greenhouse() {
    var g = blank();
    rect(g, 3, 3, 15, 14);      // glasshouse
    rect(g, 8, 15, 9, 15);      // step down
    rect(g, 8, 16, 9, 18);      // stair passage
    rect(g, 11, 16, 28, 21);    // service tunnel
    set(g, 10, 18, 'C');        // keypad door
    set(g, 2, 8, 'X');
    set(g, 29, 19, 'X');
    return rows(g);
  }

  /* ---------------- HYDROTHERAPY ---------------- */
  function hydro() {
    var g = blank();
    rect(g, 3, 3, 28, 19);
    rect(g, 13, 21, 16, 22);    // drain room
    rect(g, 14, 20, 15, 20);
    set(g, 8, 8, '#'); set(g, 8, 14, '#');
    set(g, 23, 8, '#'); set(g, 23, 14, '#');
    set(g, 2, 17, 'X');
    set(g, 16, 23, 'X');
    return rows(g);
  }

  /* ---------------- CHAPEL ---------------- */
  function chapel() {
    var g = blank();
    rect(g, 4, 3, 27, 18);
    set(g, 4, 19, 'X');
    set(g, 16, 2, 'X');
    return rows(g);
  }

  /* ---------------- SUBLEVEL 4 ---------------- */
  function sublevel() {
    var g = blank();
    rect(g, 4, 5, 27, 19);
    return rows(g);
  }

  var ZONES = {
    lobby: {
      id: 'lobby', name: 'Entrance Lobby',
      wall: 'plaster', floorTex: 'wood', ceilH: 2.6,
      floor: [58, 70, 62], ceil: [38, 50, 46],
      fog: [16, 26, 22],
      map: lobby(),
      spawn: { x: 7.5, y: 11.5, ang: -Math.PI / 2 },
      lights: [{ x: 10.5, y: 8.5 }, { x: 20.5, y: 8.5 }, { x: 15.5, y: 17.5 }, { x: 20.5, y: 18.5 }],
      items: [
        { x: 8.5, y: 9.5, id: 'flashlight', name: 'Flashlight' },
        { x: 25.5, y: 11.5, id: 'calm', name: 'Calm Injector' }
      ],
      notes: [
        { x: 12.5, y: 12.5, title: 'Torn Notice', text: "ASHWOOD SANITARIUM\nVisiting hours end at eight.\n\nPatients are not permitted in Sublevel 4.\n\nThe water is not safe to drink.\n\nBy order of the medical director, Dr. H. Marsh.\nPosted 14 September 1994." },
        { x: 6.5, y: 4.5, title: 'Ashwood Brochure', text: "ASHWOOD SANITARIUM\nA rest for the tired mind. Founded 1901.\n\nForty beds. Private rooms. Hydrotherapy.\nWe take the fear out of the tired mind.\n\nVisitors welcome. Voluntary admissions only.\n\nDr. Silas Ashwood, Founder\n(Formerly the Ashwood Mill Pond.)" },
        { x: 25.5, y: 8.5, title: 'Nora\'s Last Letter', text: "Ell,\n\nI am signing in tonight. Not as a nurse. As a patient. They will not let me keep my name, so I will be Nora Rowan until this is over.\n\nIf I am not home by the first snow, forget you had a sister. Do not come looking.\n\nI mean it.\n\nN." },
        { x: 19.5, y: 16.5, title: 'Ribbon Note', text: "A stack of paper sits by the typewriter, with a line in Nora's hand on the top sheet:\n\n'Notes survive. Memory does not. Write it down, and the ribbon will remember for you.'\n\nThe typewriter ribbon is fresh." }
      ],
      doorNames: { '15,14': 'Corridor', '17,18': 'Save Room' },
      props: [
        { x: 24.5, y: 6.5, type: 'reception' }, { x: 25.6, y: 5.5, type: 'chair' }, { x: 6.5, y: 5.5, type: 'chair' },
        { x: 5.5, y: 6.5, type: 'crate' }, { x: 26.5, y: 12.5, type: 'shelf' },
        { x: 13.5, y: 5.5, type: 'lamp' }, { x: 22.5, y: 7.5, type: 'wheelchair' },
        { x: 8.5, y: 4.5, type: 'bench' }, { x: 11.5, y: 4.5, type: 'bench' }, { x: 17.5, y: 4.5, type: 'bench' }, { x: 20.5, y: 4.5, type: 'bench' },
        { x: 4.6, y: 4.7, type: 'plant' }, { x: 4.6, y: 12.5, type: 'plant' }, { x: 27.3, y: 4.6, type: 'plant' }, { x: 27.3, y: 13.3, type: 'plant' },
        { x: 4.45, y: 8.5, type: 'filing' }, { x: 4.45, y: 9.6, type: 'filing' },
        { x: 14.5, y: 4.5, type: 'clock' }, { x: 6.8, y: 13.5, type: 'plant_small' }, { x: 12.5, y: 13.5, type: 'plant_small' },
        { x: 5.8, y: 4.06, type: 'painting' }, { x: 9.9, y: 4.06, type: 'window' }, { x: 18.1, y: 4.06, type: 'noticeboard' },
        { x: 22.3, y: 4.06, type: 'window_b' }, { x: 27.94, y: 5.4, type: 'painting2' }, { x: 27.94, y: 9.6, type: 'window' },
        { x: 4.06, y: 10.6, type: 'sconce' }, { x: 4.06, y: 6.5, type: 'noticeboard' },
        { x: 14.35, y: 19.5, type: 'pot' }, { x: 16.65, y: 19.5, type: 'pot' }, { x: 15.5, y: 20.55, type: 'bench' },
        { x: 16.94, y: 17.4, type: 'sconce' },
        { x: 18.5, y: 16.5, type: 'plant_small' }, { x: 22.5, y: 16.55, type: 'cabinet' }, { x: 19.5, y: 18.5, type: 'chair' },
        { x: 21.9, y: 19.55, type: 'lamp' }, { x: 22.4, y: 20.3, type: 'cot' }, { x: 23.94, y: 19.5, type: 'window_b' }, { x: 18.06, y: 17.6, type: 'sconce' },
        { x: 11.5, y: 9.5, type: 'bench' }, { x: 5.8, y: 9.6, type: 'plant' }, { x: 13.4, y: 10.3, type: 'plant_small' }
      ],
      saves: [{ x: 20.5, y: 18.5 }],
      enemies: [{ x: 24.5, y: 11.5, type: 'husk' }],
      exits: [{ x: 15.5, y: 3.5, to: 'eastwing', spawn: { x: 4.5, y: 16.5, ang: 0 } }]
    },

    eastwing: {
      id: 'eastwing', name: 'East Wing',
      wall: 'tile', floorTex: 'tile', ceilH: 2.1,
      floor: [54, 70, 66], ceil: [34, 48, 48],
      fog: [14, 24, 24],
      map: eastwing(),
      spawn: { x: 4.5, y: 16.5, ang: 0 },
      lights: [{ x: 5.5, y: 9.5 }, { x: 15.5, y: 9.5 }, { x: 25.5, y: 9.5 }, { x: 15.5, y: 16.5 }],
      items: [
        { x: 5.5, y: 8.5, id: 'keycard', name: 'Ward Keycard' },
        { x: 17.5, y: 11.5, id: 'ammo', name: 'Revolver Rounds' },
        { x: 26.5, y: 11.5, id: 'tape', name: 'Tape 1: Intake' },
        { x: 24.5, y: 5.5, id: 'pipe', name: 'Steel Pipe' }
      ],
      notes: [
        { x: 13.5, y: 7.5, title: 'Duty Log', text: "1994 - 11 - 02\n\nThe Warden walks the east corridor at night. Do not answer when he knocks.\n\nNora Rourke signed out at nine. I watched her go down to Sublevel 4, not out the front door.\n\nDr. Marsh has not left her office since the second. The Warden carries her keys now.\n\n- T. Pike, orderly" },
        { x: 3.5, y: 12.5, title: 'Admissions Slip', text: "ADMISSION RECORD - COPY\n\nName: ROWAN, NORA (see: ROURKE, NORA)\nOccupation: (left blank)\nDiagnosis: fatigue, sleeplessness\nTreatment: rest, Calm, hydrotherapy as needed\nVisitors: none\n\nBelongings: one coat, one pocket recorder.\nThe recorder was returned to the patient." },
        { x: 11.5, y: 11.5, title: 'Ward Chart', text: "WARD B - NIGHT CHART\n\nBeds 1-5: asleep. Do not wake them.\nBeds 6-9: singing again. Dr. Marsh says this means the treatment is working.\n\nI was sent to measure the candles in the chapel. They burn all day. When they burn low, the singing stops and the patients scream.\n\nKeep the candles lit. Keep the doors shut." },
        { x: 28.5, y: 5.5, title: 'Case File: Wren Alder', text: "CASE FILE: ALDER, WREN, age 19.\nAdmitted 9 September by her parents. 'Fits.'\n\nPatient talks in her sleep. She asked me to write down what she says:\n\n'The water in the baths is afraid of the candles.'\n\nDr. Marsh moved her to Sublevel 4 on the first. I do not know why she is still alive.\n\n- N. Rourke, nights" }
      ],
      doorNames: { '5,14': 'Intake Room', '15,14': 'Ward', '25,14': 'Records Room' },
      props: [
        { x: 3.5, y: 5.5, type: 'bed' }, { x: 27.5, y: 12.5, type: 'cabinet' },
        { x: 7.5, y: 12.5, type: 'crate' }, { x: 12.5, y: 12.5, type: 'gurney' },
        { x: 19.5, y: 12.5, type: 'wheelchair' }, { x: 27.5, y: 6.5, type: 'shelf' },
        { x: 3.5, y: 8.5, type: 'bed' }, { x: 3.5, y: 11.5, type: 'bed' }, { x: 7.5, y: 5.5, type: 'cabinet' },
        { x: 7.4, y: 7.5, type: 'ivstand' }, { x: 6.2, y: 6.6, type: 'curtain' }, { x: 7.5, y: 10.5, type: 'chair' },
        { x: 7.3, y: 13.4, type: 'plant_small' }, { x: 4.4, y: 13.3, type: 'medcart' }, { x: 6.5, y: 13.86, type: 'radiator' },
        { x: 3.06, y: 7.2, type: 'window_b' }, { x: 3.06, y: 10.5, type: 'window' }, { x: 8.94, y: 10.5, type: 'painting' },
        { x: 11.5, y: 5.5, type: 'bed' }, { x: 13.5, y: 5.5, type: 'bed' }, { x: 15.5, y: 5.5, type: 'bed' }, { x: 17.5, y: 5.5, type: 'bed' }, { x: 19.5, y: 5.5, type: 'bed' },
        { x: 12.4, y: 6.6, type: 'ivstand' }, { x: 16.4, y: 6.6, type: 'ivstand' }, { x: 19.6, y: 6.6, type: 'ivstand' },
        { x: 14.4, y: 6.6, type: 'curtain' }, { x: 18.4, y: 6.6, type: 'curtain' },
        { x: 20.4, y: 10.4, type: 'medcart' }, { x: 18.4, y: 13.4, type: 'stool' }, { x: 14.5, y: 13.5, type: 'cabinet' }, { x: 11.4, y: 13.4, type: 'plant_small' },
        { x: 12.5, y: 5.06, type: 'window' }, { x: 16.5, y: 5.06, type: 'window' }, { x: 19.2, y: 5.06, type: 'window_b' },
        { x: 11.06, y: 9.5, type: 'sconce' }, { x: 11.06, y: 11.5, type: 'window' }, { x: 20.94, y: 9.5, type: 'noticeboard' }, { x: 20.94, y: 11.6, type: 'painting' },
        { x: 23.5, y: 5.5, type: 'filing' }, { x: 26.5, y: 5.5, type: 'shelf' }, { x: 28.4, y: 8.6, type: 'filing' }, { x: 28.4, y: 10.5, type: 'shelf' },
        { x: 23.5, y: 10.5, type: 'shelf' }, { x: 26.5, y: 8.5, type: 'desk' }, { x: 25.5, y: 11.8, type: 'chair' },
        { x: 24.5, y: 13.4, type: 'crate' }, { x: 23.4, y: 13.4, type: 'plant_small' }, { x: 27.4, y: 11.0, type: 'lamp' },
        { x: 25.5, y: 5.06, type: 'window' }, { x: 28.94, y: 7.4, type: 'window' }, { x: 28.94, y: 9.5, type: 'noticeboard' },
        { x: 4.0, y: 18.35, type: 'bench' }, { x: 7.5, y: 18.4, type: 'bench' }, { x: 18.5, y: 18.4, type: 'bench' }, { x: 22.5, y: 18.4, type: 'bench' },
        { x: 12.5, y: 16.5, type: 'gurney' }, { x: 13.6, y: 17.5, type: 'ivstand' }, { x: 20.5, y: 17.5, type: 'wheelchair' },
        { x: 3.5, y: 17.6, type: 'plant' }, { x: 28.4, y: 17.4, type: 'plant_small' },
        { x: 7.5, y: 15.14, type: 'radiator' }, { x: 19.5, y: 15.14, type: 'radiator' }, { x: 27.5, y: 15.14, type: 'radiator' },
        { x: 9.5, y: 15.07, type: 'window_b' }, { x: 11.5, y: 15.07, type: 'window' }, { x: 21.5, y: 15.06, type: 'noticeboard' },
        { x: 4.6, y: 15.1, type: 'sconce' }, { x: 27.4, y: 15.1, type: 'sconce' },
        { x: 10.5, y: 18.94, type: 'painting' }, { x: 15.5, y: 18.94, type: 'painting2' }, { x: 26.5, y: 18.94, type: 'window' },
        { x: 6.5, y: 17.6, type: 'wheelchair' }, { x: 5.5, y: 16.2, type: 'ivstand' }, { x: 8.5, y: 16.1, type: 'medcart' }
      ],
      saves: [],
      enemies: [{ x: 18.5, y: 8.5, type: 'husk' }, { x: 24.5, y: 16.5, type: 'husk' }],
      exits: [
        { x: 2.5, y: 16.5, to: 'lobby', spawn: { x: 15.5, y: 4.5, ang: Math.PI / 2 } },
        { x: 28.5, y: 19.5, to: 'greenhouse', spawn: { x: 4.5, y: 8.5, ang: 0 } }
      ]
    },

    greenhouse: {
      id: 'greenhouse', name: 'Greenhouse',
      wall: 'glass', floorTex: 'dirt', ceilH: 3.2,
      floor: [46, 66, 52], ceil: [30, 44, 40],
      fog: [16, 30, 24],
      map: greenhouse(),
      spawn: { x: 4.5, y: 8.5, ang: 0 },
      lights: [{ x: 8.5, y: 8.5 }, { x: 20.5, y: 18.5 }, { x: 26.5, y: 19.5 }],
      items: [
        { x: 12.5, y: 5.5, id: 'revolver', name: 'Revolver' },
        { x: 18.5, y: 17.5, id: 'calm', name: 'Calm Injector' },
        { x: 24.5, y: 20.5, id: 'tape', name: 'Tape 2: The Choir' }
      ],
      notes: [
        { x: 5.5, y: 12.5, title: 'Grower\'s Note', text: "The tunnel door is 4-1-9. I keep the code on the keypad so I do not forget it.\n\nDo not run in the tunnel. It listens.\n\nThe nightshade bed is the only crop Dr. Marsh cares about. Nine pounds to a batch of Calm. Pick it before the frost." },
        { x: 6.5, y: 6.5, title: 'Grower\'s Ledger', text: "Batches of Calm, Autumn 1994:\n\nSixteen. Enough for forty patients and one orderly.\n\nMarsh doubles the dose for anyone who asks questions. The Choir gets theirs in the bath water. The husks get theirs in the needle.\n\nThe Warden does not get it any more. Nothing works on him." },
        { x: 14.5, y: 10.5, title: 'Nora\'s Scrap', text: "Wren is alive. They moved her down to Sublevel 4 with the ones who sing.\n\nI found the stair behind the chapel, but the Choir will not let me near it. The candles keep them quiet, not me.\n\nI hid my tapes. One in Records, one in the tunnel, one in the chapel. If I forget, the tapes will remember.\n\n- N.R." },
        { x: 28.5, y: 21.5, title: 'Tunnel Log', text: "Tunnel carries the bath water to the old mill pond.\n\nSound carries farther. A whisper reaches the chapel. Walk soft.\n\nThe grate at the end is chained. Something behind it breathes in time with the singing." }
      ],
      doorNames: { '10,18': 'Tunnel' },
      props: [
        { x: 6.5, y: 4.5, type: 'planter' }, { x: 13.5, y: 12.5, type: 'planter' },
        { x: 4.5, y: 12.5, type: 'planter' }, { x: 14.5, y: 6.5, type: 'crate' },
        { x: 12.5, y: 16.5, type: 'barrel' }, { x: 21.5, y: 16.5, type: 'crate' },
        { x: 4.5, y: 3.45, type: 'planter' }, { x: 9.5, y: 3.45, type: 'planter' }, { x: 12.5, y: 3.45, type: 'planter' },
        { x: 10.5, y: 6.5, type: 'planter' }, { x: 7.5, y: 8.5, type: 'planter' }, { x: 13.5, y: 9.5, type: 'planter' },
        { x: 5.5, y: 10.5, type: 'planter' }, { x: 10.5, y: 12.5, type: 'planter' },
        { x: 3.4, y: 5.5, type: 'pot' }, { x: 15.5, y: 4.6, type: 'pot' }, { x: 15.5, y: 8.5, type: 'pot' }, { x: 15.5, y: 11.5, type: 'pot' },
        { x: 8.5, y: 4.5, type: 'pot' }, { x: 3.4, y: 13.5, type: 'pot' }, { x: 5.2, y: 6.8, type: 'plant' }, { x: 15.3, y: 10.2, type: 'plant' },
        { x: 11.5, y: 13.5, type: 'growtable' }, { x: 11.5, y: 10.5, type: 'wheelbarrow' }, { x: 8.5, y: 10.5, type: 'pot' },
        { x: 3.5, y: 13.5, type: 'sacks' }, { x: 6.5, y: 13.5, type: 'bucket' }, { x: 15.94, y: 7.5, type: 'hose' },
        { x: 8.0, y: 3.06, type: 'window' }, { x: 11.0, y: 3.06, type: 'window' }, { x: 14.6, y: 3.08, type: 'sconce' }, { x: 3.06, y: 11.5, type: 'sconce' },
        { x: 11.5, y: 16.4, type: 'shelf' }, { x: 15.5, y: 16.4, type: 'shelf' }, { x: 25.5, y: 16.4, type: 'shelf' },
        { x: 14.5, y: 21.3, type: 'barrel' }, { x: 17.5, y: 21.3, type: 'barrel' }, { x: 23.5, y: 21.3, type: 'barrel' },
        { x: 15.5, y: 20.4, type: 'sacks' }, { x: 19.5, y: 21.2, type: 'sacks' }, { x: 27.4, y: 20.4, type: 'sacks' },
        { x: 13.5, y: 18.4, type: 'wheelbarrow' }, { x: 22.5, y: 16.8, type: 'crate' }, { x: 24.5, y: 17.6, type: 'crate' }, { x: 26.5, y: 19.5, type: 'crate' },
        { x: 11.6, y: 20.5, type: 'pot' }, { x: 20.5, y: 21.4, type: 'pot' }, { x: 22.4, y: 21.4, type: 'plant_small' },
        { x: 13.5, y: 16.06, type: 'pipes' }, { x: 23.5, y: 16.06, type: 'pipes' }, { x: 19.5, y: 16.08, type: 'sconce' },
        { x: 27.5, y: 16.08, type: 'sconce' }, { x: 28.94, y: 17.5, type: 'window_b' },
        { x: 6.5, y: 9.6, type: 'wheelbarrow' }, { x: 8.4, y: 7.4, type: 'pot' }, { x: 3.5, y: 4.5, type: 'pot' }
      ],
      saves: [],
      enemies: [{ x: 12.5, y: 11.5, type: 'husk' }, { x: 20.5, y: 19.5, type: 'husk' }],
      exits: [
        { x: 2.5, y: 8.5, to: 'eastwing', spawn: { x: 27.5, y: 17.5, ang: Math.PI } },
        { x: 29.5, y: 19.5, to: 'hydro', spawn: { x: 4.5, y: 17.5, ang: 0 } }
      ]
    },

    hydro: {
      id: 'hydro', name: 'Hydrotherapy',
      wall: 'tile', floorTex: 'tile', ceilH: 2.5,
      floor: [50, 68, 72], ceil: [30, 42, 50],
      fog: [14, 24, 28],
      map: hydro(),
      spawn: { x: 4.5, y: 17.5, ang: 0 },
      lights: [{ x: 8.5, y: 6.5 }, { x: 22.5, y: 11.5 }, { x: 15.5, y: 16.5 }],
      items: [
        { x: 6.5, y: 5.5, id: 'fuse', name: 'Ceramic Fuse' },
        { x: 26.5, y: 6.5, id: 'fuse', name: 'Ceramic Fuse' },
        { x: 25.5, y: 17.5, id: 'fuse', name: 'Ceramic Fuse' },
        { x: 12.5, y: 18.5, id: 'ammo', name: 'Revolver Rounds' },
        { x: 14.5, y: 12.5, id: 'calm', name: 'Calm Injector' }
      ],
      notes: [
        { x: 20.5, y: 15.5, title: 'Maintenance Card', text: "Three fuses for the main breaker. One at each bath. One behind the pump.\n\nWithout power the chapel door stays shut.\n\nThe breaker is on the east wall. Do not stand in the water when you set it." },
        { x: 13.5, y: 3.5, title: 'Hydrotherapy Log', text: "1994 - 11 - 03\n\nBaths at four degrees.\n\nFour minutes is rest.\nSix minutes is quiet.\nEight minutes, and they start to sing.\n\nDr. Marsh says the fear drains out with the heat. I say we are boiling it out of them.\n\n- T. Pike" },
        { x: 28.5, y: 3.5, title: 'Calm Formula', text: "CALM\nNightshade tincture. Bromide. Distilled pond water.\n\nFear is water in the vessel. We drain the vessel a cup at a time.\n\nA patient who complains of numbness is nearly well. A patient who complains of nothing is ready for the ward.\n\n- H. Marsh, M.D." },
        { x: 3.5, y: 19.5, title: 'Patient\'s Scrawl', text: "If you can still read, do not take the Calm.\n\nIt makes the quiet inside your head. It makes you forget your own name.\n\nMy name was...\n\nI think I had a daughter. I think she had a red coat.\n\nDo not take the Calm." }
      ],
      props: [
        { x: 27.5, y: 10.5, type: 'breaker' }, { x: 9.5, y: 10.5, type: 'tub' },
        { x: 22.5, y: 6.5, type: 'tub' }, { x: 6.5, y: 15.5, type: 'gurney' },
        { x: 18.5, y: 6.5, type: 'gurney' }, { x: 12.5, y: 4.5, type: 'shelf' },
        { x: 26.5, y: 16.5, type: 'barrel' }, { x: 4.5, y: 4.5, type: 'crate' },
        { x: 13.5, y: 7.5, type: 'tub' }, { x: 19.5, y: 11.5, type: 'tub' }, { x: 25.5, y: 4.4, type: 'tub' },
        { x: 4.4, y: 9.5, type: 'boiler' }, { x: 27.4, y: 13.4, type: 'boiler' },
        { x: 4.4, y: 6.5, type: 'tank' }, { x: 16.5, y: 4.4, type: 'tank' }, { x: 27.4, y: 5.4, type: 'tank' }, { x: 10.4, y: 4.5, type: 'tank' },
        { x: 16.5, y: 9.5, type: 'gurney' }, { x: 8.4, y: 12.5, type: 'medcart' }, { x: 24.5, y: 12.5, type: 'medcart' },
        { x: 11.5, y: 9.5, type: 'ivstand' }, { x: 21.5, y: 12.5, type: 'ivstand' }, { x: 11.5, y: 15.5, type: 'ivstand' },
        { x: 7.5, y: 12.5, type: 'stool' }, { x: 18.5, y: 14.5, type: 'stool' }, { x: 17.5, y: 7.5, type: 'stool' },
        { x: 10.5, y: 12.4, type: 'bucket' }, { x: 21.5, y: 11.5, type: 'bucket' }, { x: 26.5, y: 15.4, type: 'bucket' }, { x: 8.5, y: 16.5, type: 'bucket' },
        { x: 7.0, y: 3.06, type: 'pipes' }, { x: 20.0, y: 3.06, type: 'pipes' }, { x: 26.0, y: 3.06, type: 'pipes' }, { x: 3.06, y: 11.5, type: 'pipes' },
        { x: 15.5, y: 3.15, type: 'radiator' }, { x: 22.5, y: 3.15, type: 'radiator' },
        { x: 3.06, y: 6.5, type: 'window_b' }, { x: 28.94, y: 8.5, type: 'window' },
        { x: 6.5, y: 19.94, type: 'window' }, { x: 20.5, y: 19.94, type: 'window_b' }, { x: 24.5, y: 19.94, type: 'window_b' },
        { x: 3.07, y: 16.5, type: 'sconce' }, { x: 28.93, y: 15.5, type: 'sconce' },
        { x: 13.5, y: 21.5, type: 'bucket' }, { x: 16.4, y: 21.5, type: 'bucket' }, { x: 13.5, y: 22.4, type: 'barrel' }, { x: 15.0, y: 22.5, type: 'sacks' },
        { x: 9.5, y: 17.5, type: 'gurney' }, { x: 11.5, y: 16.6, type: 'tub' }, { x: 5.5, y: 18.5, type: 'boiler' }, { x: 7.4, y: 16.6, type: 'stool' }
      ],
      saves: [],
      enemies: [{ x: 10.5, y: 10.5, type: 'husk' }, { x: 22.5, y: 16.5, type: 'husk' }],
      exits: [
        { x: 2.5, y: 17.5, to: 'greenhouse', spawn: { x: 27.5, y: 19.5, ang: Math.PI } },
        { x: 16.5, y: 23.5, to: 'chapel', spawn: { x: 4.5, y: 17.5, ang: 0 }, need: 'power' }
      ]
    },

    chapel: {
      id: 'chapel', name: 'The Choir Chapel',
      wall: 'stone', floorTex: 'stone', ceilH: 3.4,
      floor: [62, 56, 52], ceil: [32, 32, 42],
      fog: [18, 18, 26],
      map: chapel(),
      spawn: { x: 4.5, y: 17.5, ang: 0 },
      lights: [{ x: 16.5, y: 6.5 }, { x: 8.5, y: 12.5 }, { x: 24.5, y: 12.5 }],
      items: [
        { x: 25.5, y: 6.5, id: 'tape', name: 'Tape 3: Nora' },
        { x: 14.5, y: 13.5, id: 'ammo', name: 'Revolver Rounds' },
        { x: 24.5, y: 15.5, id: 'calm', name: 'Calm Injector' }
      ],
      notes: [
        { x: 6.5, y: 15.5, title: 'Hymn Sheet', text: "They sing while the candles burn. Put out all three and the Choir sleeps.\n\nThen the stair to Sublevel 4 will open.\n\nHymn of the Choir:\n'Sleep, little sparrow, the water is deep.\nClose your eyes, the candles will keep.'\n\nDo not light a candle again." },
        { x: 5.5, y: 3.5, title: 'Order of Service', text: "ASHWOOD SANITARIUM\nORDER OF SERVICE\n\nSunday. The Warden reads. The patients sing.\n\nThe candles are lit at six in the morning and are never let out.\n\n'Blessed are the numb, for they shall not feel the water.'\n\n- Dr. H. Marsh" },
        { x: 26.5, y: 17.5, title: 'Nora\'s Last Page', text: "I am forgetting words.\n\nI wrote my sister's name on my wrist in ink, but the bath took it. Ell. Her name is Ell.\n\nIf she comes, she must take Wren or the files. Not me. I am not worth a witness.\n\nIf the lights are low and the singing stops, tell her I left the song in the third tape.\n\n- N." }
      ],
      props: [
        { x: 15.5, y: 5.5, type: 'altar' },
        { x: 10.5, y: 10.5, type: 'candle' },
        { x: 16.5, y: 10.5, type: 'candle' },
        { x: 22.5, y: 10.5, type: 'candle' },
        { x: 9.5, y: 13.5, type: 'pew' }, { x: 22.5, y: 13.5, type: 'pew' },
        { x: 9.5, y: 15.5, type: 'pew' }, { x: 22.5, y: 15.5, type: 'pew' },
        { x: 6.5, y: 6.5, type: 'pillar' }, { x: 25.5, y: 6.5, type: 'pillar' },
        { x: 5.5, y: 17.5, type: 'crate' }, { x: 25.5, y: 17.5, type: 'shelf' },
        { x: 8.5, y: 12.5, type: 'pew' }, { x: 11.5, y: 12.5, type: 'pew' }, { x: 20.5, y: 12.5, type: 'pew' }, { x: 23.5, y: 12.5, type: 'pew' },
        { x: 8.5, y: 14.5, type: 'pew' }, { x: 11.5, y: 14.5, type: 'pew' }, { x: 20.5, y: 14.5, type: 'pew' },
        { x: 11.5, y: 16.5, type: 'pew' }, { x: 20.5, y: 16.5, type: 'pew' },
        { x: 11.5, y: 5.4, type: 'lectern' }, { x: 19.5, y: 4.5, type: 'statue' }, { x: 25.4, y: 4.4, type: 'organ' },
        { x: 7.4, y: 4.4, type: 'candelabra' }, { x: 13.2, y: 4.5, type: 'candelabra' }, { x: 13.5, y: 17.5, type: 'font' },
        { x: 5.4, y: 4.4, type: 'pot' }, { x: 26.4, y: 8.5, type: 'pot' }, { x: 5.4, y: 8.5, type: 'plant' }, { x: 26.4, y: 13.5, type: 'plant' },
        { x: 14.5, y: 18.4, type: 'bench' },
        { x: 9.5, y: 3.06, type: 'stainedglass' }, { x: 18.5, y: 3.06, type: 'stainedglass' }, { x: 22.5, y: 3.06, type: 'stainedglass' },
        { x: 12.5, y: 18.94, type: 'stainedglass' }, { x: 19.5, y: 18.94, type: 'stainedglass' },
        { x: 4.06, y: 8.5, type: 'sconce' }, { x: 4.06, y: 13.5, type: 'sconce' }, { x: 4.06, y: 17.5, type: 'sconce' },
        { x: 27.94, y: 8.5, type: 'sconce' }, { x: 27.94, y: 12.5, type: 'sconce' }, { x: 27.94, y: 15.5, type: 'sconce' },
        { x: 4.06, y: 10.5, type: 'painting' }, { x: 27.94, y: 10.5, type: 'painting2' },
        { x: 7.5, y: 17.6, type: 'candelabra' }
      ],
      saves: [],
      enemies: [
        { x: 8.5, y: 4.5, type: 'choir' },
        { x: 23.5, y: 4.5, type: 'choir' },
        { x: 16.5, y: 16.5, type: 'choir' },
        { x: 26.5, y: 16.5, type: 'warden', ang: Math.PI }
      ],
      exits: [
        { x: 4.5, y: 19.5, to: 'hydro', spawn: { x: 16.5, y: 22.5, ang: -Math.PI / 2 } },
        { x: 16.5, y: 2.5, to: 'sublevel', spawn: { x: 6.5, y: 17.5, ang: -Math.PI / 2 }, need: 'silence' }
      ]
    },

    sublevel: {
      id: 'sublevel', name: 'Sublevel 4',
      wall: 'stone', floorTex: 'stone', ceilH: 1.7,
      floor: [54, 46, 46], ceil: [26, 26, 34],
      fog: [22, 14, 14],
      map: sublevel(),
      spawn: { x: 6.5, y: 17.5, ang: -Math.PI / 2 },
      lights: [{ x: 16.5, y: 7.5 }, { x: 10.5, y: 16.5 }, { x: 22.5, y: 16.5 }],
      items: [{ x: 20.5, y: 12.5, id: 'calm', name: 'Calm Injector' }],
      notes: [
        { x: 10.5, y: 17.5, title: 'Page in Ell\'s Hand', text: "Nora. Wren. The files.\n\nI can carry one thing out of here. Choose.\n\nThree tapes make a witness.\nThree candles make a silence.\nEvery soul left breathing makes a mercy.\nNo Calm in my blood.\n\nGod forgive me for the ones I leave behind." },
        { x: 26.5, y: 19.5, title: 'Marsh\'s Last Entry', text: "1994 - 11 - 02\n\nGideon will not stop. I am tired of running from him, and he only wants to help.\n\nThe Warden does not need me any more. The work goes on without me.\n\nIf I am not in my office, look in the last bath.\n\n- H. Marsh" }
      ],
      props: [
        { x: 22.5, y: 8.5, type: 'nora', face: Math.PI / 2 },
        { x: 8.5, y: 8.5, type: 'wren', face: Math.PI / 2 },
        { x: 16.5, y: 15.5, type: 'evidence' },
        { x: 26.5, y: 17.5, type: 'burner' },
        { x: 5.5, y: 6.5, type: 'crate' }, { x: 10.5, y: 13.5, type: 'pillar' },
        { x: 26.5, y: 12.5, type: 'crate' }, { x: 5.5, y: 18.5, type: 'shelf' },
        { x: 19.5, y: 18.5, type: 'barrel' },
        { x: 5.4, y: 10.5, type: 'shelf' }, { x: 5.4, y: 13.5, type: 'shelf' }, { x: 10.5, y: 8.5, type: 'pillar' }, { x: 10.5, y: 18.5, type: 'pillar' },
        { x: 12.5, y: 5.45, type: 'tank' }, { x: 15.5, y: 5.4, type: 'furnace' }, { x: 18.5, y: 5.45, type: 'tank' }, { x: 26.4, y: 5.5, type: 'tank' },
        { x: 6.4, y: 5.5, type: 'cot' }, { x: 21.5, y: 5.4, type: 'cot' }, { x: 5.4, y: 15.5, type: 'cot' },
        { x: 6.5, y: 7.5, type: 'restraint' }, { x: 12.4, y: 15.5, type: 'medcart' }, { x: 24.5, y: 11.5, type: 'medcart' },
        { x: 9.5, y: 11.5, type: 'ivstand' }, { x: 19.5, y: 13.5, type: 'ivstand' }, { x: 13.5, y: 10.5, type: 'stool' }, { x: 23.5, y: 10.5, type: 'stool' },
        { x: 16.5, y: 12.5, type: 'gurney' }, { x: 13.5, y: 18.35, type: 'crate' }, { x: 25.5, y: 18.5, type: 'barrel' },
        { x: 8.4, y: 18.4, type: 'sacks' }, { x: 23.4, y: 18.8, type: 'sacks' }, { x: 12.5, y: 16.5, type: 'bucket' }, { x: 23.5, y: 15.5, type: 'bucket' },
        { x: 7.5, y: 19.94, type: 'pipes' }, { x: 15.5, y: 19.94, type: 'pipes' }, { x: 24.5, y: 19.94, type: 'pipes' },
        { x: 4.06, y: 8.5, type: 'window_b' }, { x: 27.94, y: 8.5, type: 'window_b' }, { x: 27.94, y: 14.5, type: 'window_b' },
        { x: 4.06, y: 17.5, type: 'sconce' }, { x: 27.94, y: 11.5, type: 'sconce' },
        { x: 8.5, y: 16.5, type: 'gurney' }
      ],
      saves: [],
      enemies: [{ x: 14.5, y: 9.5, type: 'husk' }, { x: 24.5, y: 14.5, type: 'husk' }, { x: 24.5, y: 6.5, type: 'warden', ang: Math.PI / 2 }],
      exits: []
    }
  };

  ASH.MAP_W = W;
  ASH.MAP_H = H;
  ASH.ZONES = ZONES;
  ASH.ZONE_ORDER = ['lobby', 'eastwing', 'greenhouse', 'hydro', 'chapel', 'sublevel'];
  ASH.WALK = { '.': 1, 'X': 1, 'D': 1, 'K': 1, 'C': 1 };
  ASH.SOLID = { '#': 1 };
})();
