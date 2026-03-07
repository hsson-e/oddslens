import {
  type NormalizedMarket,
  normalizeMetaculus,
} from '@/lib/normalizers/market-normalizer';

const METACULUS_API_URL =
  'https://www.metaculus.com/api2/questions/?limit=100&status=open&order_by=-activity&type=forecast';

export async function fetchMetaculusMarkets(): Promise<NormalizedMarket[]> {
  try {
    const response = await fetch(METACULUS_API_URL);

    if (!response.ok) {
      throw new Error(
        `Metaculus API error: ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();

    // Metaculus returns { results: [...] }
    const questions = Array.isArray(data?.results) ? data.results : [];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return questions.map((q: any) =>
      normalizeMetaculus({
        id: q.id,
        title: q.title,
        community_prediction: q.community_prediction,
        number_of_predictions: q.number_of_predictions,
        publish_time: q.publish_time,
        close_time: q.close_time,
      })
    );
  } catch (error) {
    console.error('[Metaculus] Failed to fetch markets:', error);
    return [];
  }
}
