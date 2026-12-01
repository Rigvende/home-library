export function isSuccessfulLoginRedirect(redirectUrl: string) {
  const destination = new URL(redirectUrl, "http://localhost");
  return (
    destination.pathname === "/library" &&
    !destination.searchParams.has("error")
  );
}
