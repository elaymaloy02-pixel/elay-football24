
const FOOTBALL_DATA_BASE =
  "https://cdn.jsdelivr.net/gh/oladeeayo/open-matchday@master/data";

const FOOTBALL_LEAGUES = {
  premier: "ENG_1_premier-league",
  laliga: "ESP_1_la-liga",
  seriea: "ITA_1_serie-a",
  bundesliga: "GER_1_bundesliga",
  ligue1: "FRA_1_ligue-1",
  superlig: "TUR_1_super-lig",
  champions: "UEFA_1_champions-league"
};

function parseFootballCSV(csv) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < csv.length; i++) {
    const c = csv[i];

    if (c === '"') {
      if (quoted && csv[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (c === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((c === "\n" || c === "\r") && !quoted) {
      if (c === "\r" && csv[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some(v => v.trim())) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += c;
    }
  }

  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }

  const headers = rows.shift().map(v => v.trim());

  return rows.map(values =>
    Object.fromEntries(
      headers.map((header, i) => [
        header,
        (values[i] || "").trim()
      ])
    )
  );
}

async function getFootballFile(league, file) {
  const folder = FOOTBALL_LEAGUES[league];

  if (!folder) {
    throw new Error("Неизвестная футбольная лига");
  }

  const url =
    `${FOOTBALL_DATA_BASE}/${folder}/${file}_2627.csv`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Футбольные данные пока недоступны");
  }

  return parseFootballCSV(await response.text());
}

async function loadFootballLeague(league) {
  const [results, fixtures, goals] = await Promise.all([
    getFootballFile(league, "results"),
    getFootballFile(league, "fixtures"),
    getFootballFile(league, "goals").catch(() => [])
  ]);

  return {
    results,
    fixtures,
    goals,
    updated: new Date().toISOString()
  };
}

window.FOOTBALL_LEAGUES = FOOTBALL_LEAGUES;
window.loadFootballLeague = loadFootballLeague;
