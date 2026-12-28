import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container page">
      <h1>404</h1>
      <p>صفحه پیدا نشد · Page not found</p>
      <Link className="button" href="/fa/">
        پودوین
      </Link>
    </div>
  );
}
