// Âm lịch Việt Nam (múi giờ 7), theo thuật toán của Hồ Ngọc Đức.
export type LunarDate = {
  day: number;
  month: number;
  year: number;
  leap: boolean;
};

const HANOI = 7;
const MONTH = 29.530588853;
const rad = Math.PI / 180;
const sin = (degrees: number) => Math.sin(degrees * rad);

const julianDay = (year: number, month: number, date: number) =>
  Math.floor(Date.UTC(year, month - 1, date) / 86_400_000) + 2440588;

function newMoon(k: number, zone: number) {
  const t = k / 1236.85;
  const t2 = t * t;
  const t3 = t2 * t;
  const sun = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3;
  const moon = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3;
  const node = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3;
  const mean =
    2415020.75933 +
    29.53058868 * k +
    0.0001178 * t2 -
    0.000000155 * t3 +
    0.00033 * sin(166.56 + 132.87 * t - 0.009173 * t2);
  const shift =
    (0.1734 - 0.000393 * t) * sin(sun) +
    0.0021 * sin(2 * sun) -
    0.4068 * sin(moon) +
    0.0161 * sin(2 * moon) -
    0.0004 * sin(3 * moon) +
    0.0104 * sin(2 * node) -
    0.0051 * sin(sun + moon) -
    0.0074 * sin(sun - moon) +
    0.0004 * sin(2 * node + sun) -
    0.0004 * sin(2 * node - sun) -
    0.0006 * sin(2 * node + moon) +
    0.001 * sin(2 * node - moon) +
    0.0005 * sin(2 * moon + sun);
  const delta =
    t < -11
      ? 0.001 +
        0.000839 * t +
        0.0002261 * t2 -
        0.00000845 * t3 -
        0.000000081 * t * t3
      : -0.000278 + 0.000265 * t + 0.000262 * t2;
  return Math.floor(mean + shift - delta + 0.5 + zone / 24);
}

function sunSector(dayNumber: number, zone: number) {
  const t = (dayNumber - 2451545.5 - zone / 24) / 36525;
  const t2 = t * t;
  const mean = 357.5291 + 35999.0503 * t - 0.0001559 * t2 - 0.00000048 * t * t2;
  const long =
    280.46645 +
    36000.76983 * t +
    0.0003032 * t2 +
    (1.9146 - 0.004817 * t - 0.000014 * t2) * sin(mean) +
    (0.019993 - 0.000101 * t) * sin(2 * mean) +
    0.00029 * sin(3 * mean);
  return Math.floor((((long % 360) + 360) % 360) / 30);
}

function monthEleven(year: number, zone: number) {
  const k = Math.floor((julianDay(year, 12, 31) - 2415021) / MONTH);
  const start = newMoon(k, zone);
  return sunSector(start, zone) >= 9 ? newMoon(k - 1, zone) : start;
}

function leapOffset(eleven: number, zone: number) {
  const k = Math.floor((eleven - 2415021.076998695) / MONTH + 0.5);
  let i = 1;
  let last;
  let sector = sunSector(newMoon(k + i, zone), zone);
  do {
    last = sector;
    i++;
    sector = sunSector(newMoon(k + i, zone), zone);
  } while (sector !== last && i < 14);
  return i - 1;
}

export function lunarDate(date: string, zone = HANOI): LunarDate {
  const [year, month, at] = date.split('-').map(Number);
  const number = julianDay(year, month, at);
  let k = Math.floor((number - 2415021.076998695) / MONTH) + 1;
  let start = newMoon(k, zone);
  while (start > number) start = newMoon(--k, zone);
  let from = monthEleven(year, zone);
  let to = from;
  let lunarYear = year;
  if (from >= start) from = monthEleven(year - 1, zone);
  else {
    lunarYear = year + 1;
    to = monthEleven(year + 1, zone);
  }
  const passed = Math.floor((start - from) / 29);
  let lunarMonth = passed + 11;
  let leap = false;
  if (to - from > 365) {
    const extra = leapOffset(from, zone);
    if (passed >= extra) {
      lunarMonth = passed + 10;
      leap = passed === extra;
    }
  }
  if (lunarMonth > 12) lunarMonth -= 12;
  if (lunarMonth >= 11 && passed < 4) lunarYear--;
  return { day: number - start + 1, month: lunarMonth, year: lunarYear, leap };
}

const stems = 'Canh,Tân,Nhâm,Quý,Giáp,Ất,Bính,Đinh,Mậu,Kỷ'.split(',');
const branches = 'Thân,Dậu,Tuất,Hợi,Tý,Sửu,Dần,Mão,Thìn,Tỵ,Ngọ,Mùi'.split(',');
export const lunarYearName = (year: number) =>
  stems[year % 10] + ' ' + branches[year % 12];

export function shortLunar(date: string) {
  const { day, month, year, leap } = lunarDate(date);
  return [
    'Âm lịch ' + day + '/' + month + (leap ? ' nhuận' : ''),
    'Năm ' + lunarYearName(year),
  ];
}

export function lunarText(date: string) {
  const { day, month, year, leap } = lunarDate(date);
  const name = month === 1 ? 'Giêng' : month === 12 ? 'Chạp' : String(month);
  return (
    day +
    ' tháng ' +
    name +
    (leap ? ' nhuận' : '') +
    ' năm ' +
    lunarYearName(year)
  );
}
