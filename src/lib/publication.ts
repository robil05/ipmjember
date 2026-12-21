export function canPublish(role: string) {
  return role === "ADMIN" || role === "EDITOR";
}

export function canEditArticle(user: {id:string;role:string}, article: {authorId:string;status:string}) {
  return user.id === article.authorId || user.role === "ADMIN" ||
    (user.role === "EDITOR" && ["PENDING","PUBLISHED"].includes(article.status));
}

export function isScheduled(article: {status:string;publishedAt?:Date|string|number|null}, now=Date.now()) {
  return article.status === "PUBLISHED" && !!article.publishedAt && new Date(article.publishedAt).getTime()>now;
}

export function wibInput(date: Date | string | number) {
  return new Date(new Date(date).getTime()+7*3600000).toISOString().slice(0,16);
}

export function parseSchedule(value:string, now=Date.now()) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value)) return null;
  const date = new Date(value+":00+07:00");
  return date.getTime()>now && wibInput(date)===value ? date : null;
}

export function publicationLabel(date: Date|string|number) {
  return new Date(date).toLocaleString("id-ID", {
    timeZone:"Asia/Jakarta",dateStyle:"medium",timeStyle:"short"
  })+" WIB";
}
