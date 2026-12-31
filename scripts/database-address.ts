/** The address of a database with another sign-in: "postgresql://role:password@host/name". */
export function withSignIn(address: string, role: string, password: string) {
  const url = new URL(address);
  // They can also be here, and would win over the ones we write.
  for (const name of ["user", "password"]) url.searchParams.delete(name);
  url.username = role;
  url.password = password;
  return url.href;
}

/** Neon's shared connections are for the website. Setting up needs one of its own. */
export const directOf = (address: string) => address.replace(/-pooler(?=\.[^/]*neon\.tech)/, "");

/** The same address as the settings that psql reads, so the password isn't in its command. */
export function signInOf(address: string) {
  const url = new URL(address);
  if (!url.username || !url.password || url.searchParams.has("password"))
    throw new Error("The address needs its sign-in before the @: postgresql://user:password@host");
  return {
    PGHOST: url.hostname,
    PGPORT: url.port || "5432",
    PGUSER: decodeURIComponent(url.username),
    PGPASSWORD: decodeURIComponent(url.password),
    PGDATABASE: decodeURIComponent(url.pathname.slice(1)),
    PGSSLMODE: url.searchParams.get("sslmode") ?? "require",
    // Without it, the password could go to a server that only says it is ours.
    PGCHANNELBINDING: url.searchParams.get("channel_binding") ?? "prefer",
  };
}
