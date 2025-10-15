import { createClient } from "@supabase/supabase-js";

const URL = "https://lzetqbpprfzktkmuvyvh.supabase.co";
const PUBLISHABLE_KEY = "sb_publishable_UGjGZ9YavOKjzbF0NJf4IQ_t1FDGuTp";

const default_supabase = () => {
  return createClient(URL, PUBLISHABLE_KEY);
}

const clerk_supabase = (session: any) => {
  const client = createClient(URL, PUBLISHABLE_KEY,
    {
      auth: { persistSession: true, autoRefreshToken: true },
      global: {
        fetch: async (url, options = {}) => {
          if(!session) return fetch(url, options);
          // Supabase accepts Clerk's normal session token once Clerk is added
          // under Authentication > Sign In / Providers in the dashboard
          const clerkToken = await session.getToken();
          if (!clerkToken) return fetch(url, options);

          // Construct fetch headers
          const headers = new Headers(options?.headers);
          headers.set("Authorization", `Bearer ${clerkToken}`);
          // Now call the default fetch
          return fetch(url, {
            ...options,
            headers,
          });
        },
      },
    }
  );
  return client;
};
export { default_supabase, clerk_supabase };
