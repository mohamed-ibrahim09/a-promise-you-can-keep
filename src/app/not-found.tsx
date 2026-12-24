import Link from "next/link";
export const metadata = { title: "Page not found" };
export default function NotFound() {
  return <main className="guest"><h1>This page does not exist.</h1><p lang="ar" dir="rtl">الصفحة دي مش موجودة.</p><p><Link className="main" href="/">Go to the first page</Link></p></main>;
}
