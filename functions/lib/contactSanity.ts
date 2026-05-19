import type { ContactFormSettings, ContactPayload, EmailDeliveryStatus } from './contactTypes';

type SanityEnv = {
  PUBLIC_SANITY_PROJECT_ID?: string;
  PUBLIC_SANITY_DATASET?: string;
  SANITY_API_READ_TOKEN?: string;
  SANITY_API_WRITE_TOKEN?: string;
  SANITY_API_PREVIEW_TOKEN?: string;
};

const settingsQuery = `*[_type == "siteContent" && locale == $locale && page == "home"][0].homeCopy.contact.formSettings`;

const legacySettingsQuery = `*[_type == "siteContent" && locale == $locale && !defined(page)][0].copy.contact.formSettings`;

export async function fetchContactFormSettings(
  locale: string,
  env: SanityEnv,
): Promise<ContactFormSettings | null> {
  const projectId = env.PUBLIC_SANITY_PROJECT_ID;
  const dataset = env.PUBLIC_SANITY_DATASET ?? 'production';
  const token = env.SANITY_API_READ_TOKEN;

  if (!projectId || !token) return null;

  const fetchSettings = async (query: string) => {
    const params = new URLSearchParams({
      query,
      $locale: JSON.stringify(locale),
    });
    const url = `https://${projectId}.api.sanity.io/v2024-01-01/data/query/${dataset}?${params}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: ContactFormSettings | null };
    return data.result ?? null;
  };

  const result = await fetchSettings(settingsQuery);
  if (result) return result;

  const legacyRes = await fetch(
    `https://${projectId}.api.sanity.io/v2024-01-01/data/query/${dataset}?${new URLSearchParams({
      query: legacySettingsQuery,
      $locale: JSON.stringify(locale),
    })}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!legacyRes.ok) return null;
  const legacyData = (await legacyRes.json()) as { result?: ContactFormSettings | null };
  return legacyData.result ?? null;
}

export async function createContactSubmission(
  payload: ContactPayload,
  emailStatus: EmailDeliveryStatus,
  env: SanityEnv,
): Promise<{ ok: true; id: string } | { ok: false; message: string }> {
  const projectId = env.PUBLIC_SANITY_PROJECT_ID;
  const dataset = env.PUBLIC_SANITY_DATASET ?? 'production';
  const token =
    env.SANITY_API_WRITE_TOKEN?.trim() || env.SANITY_API_PREVIEW_TOKEN?.trim();

  if (!projectId || !token) {
    return { ok: false, message: 'Sanity write token not configured' };
  }

  const doc = {
    _type: 'contactSubmission' as const,
    submittedAt: new Date().toISOString(),
    name: payload.name,
    email: payload.email,
    phone: payload.phone ?? '',
    company: payload.company ?? '',
    jobTitle: payload.title ?? '',
    industry: payload.industry ?? '',
    companySize: payload.companySize ?? '',
    primaryInterest: payload.primaryInterest ?? '',
    projectTimeline: payload.projectTimeline ?? '',
    currentSystems: payload.currentSystems ?? '',
    brief: payload.brief ?? '',
    locale: payload.locale ?? 'en',
    emailStatus,
    source: 'website',
  };

  const res = await fetch(
    `https://${projectId}.api.sanity.io/v2024-01-01/data/mutate/${dataset}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        mutations: [{ create: doc }],
      }),
    },
  );

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    return { ok: false, message: text || res.statusText };
  }

  const data = (await res.json()) as {
    results?: Array<{ id?: string; documentId?: string }>;
  };
  const id = data.results?.[0]?.id ?? data.results?.[0]?.documentId ?? '';
  return { ok: true, id };
}

