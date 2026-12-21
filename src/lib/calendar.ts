export function calendarMonth(raw: string | undefined, today: string) {
  const month = typeof raw === "string" && /^(19|20)\d{2}-(0[1-9]|1[012])$/.test(raw)
    ? raw : today.slice(0,7);
  const [year, number] = month.split("-").map(Number);
  const start = new Date(Date.UTC(year,number-1,1));
  const shift = (delta: number) => new Date(Date.UTC(year,number-1+delta,1)).toISOString().slice(0,7);
  return {
    canGoBack: month !== "1900-01", canGoForward: month !== "2099-12",
    month, previous: shift(-1), next: shift(1),
    offset: (start.getUTCDay()+6)%7,
    length: new Date(Date.UTC(year,number,0)).getUTCDate(),
    label: start.toLocaleDateString("id-ID",{ month:"long",year:"numeric",timeZone:"UTC" }),
  };
}
