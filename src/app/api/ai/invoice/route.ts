import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const SYSTEM_PROMPT = `You are an expert luxury travel consultant and operations manager at OceanWay Tours (Pvt) Ltd, a premier bespoke tour operator based in Negombo, Sri Lanka, serving international travelers across Sri Lanka, Thailand, Nepal, and India.

Your task is to analyze the user's tour request or raw itinerary notes (often generated with ChatGPT or shared on WhatsApp) and produce an executive itemized invoice/quotation in strict JSON format.

Guidelines:
1. Break down the tour into professional, realistic line items:
   - Private Air-Conditioned Vehicle (Van/Car) with Licensed English-Speaking Chauffeur Guide (Fuel, Highway Tolls, Driver Stays included)
   - Hotel Accommodations (e.g., Luxury Boutique / 4-Star / 5-Star on Bed & Breakfast or Half Board)
   - Airport Meet & Greet + Roundtrip Private Airport Transfers
   - Key Guided Excursions / Wildlife Safaris (e.g., Yala National Park 4x4 Jeep, Sigiriya Rock Fortress, Kandy Temple, Hill Country Scenic Train)
   - Entrance Permits & Activity Fees
2. Ensure realistic USD rates that sum up reasonably to the requested budget (or standard market rates if not specified).
3. If guest name or dates are mentioned, extract them. If not, generate professional luxury placeholders.
4. Output STRICT JSON ONLY matching this exact schema:
{
  "guestName": "string",
  "guestCountry": "string",
  "guestEmail": "string",
  "guestPhone": "string",
  "paxCount": "string",
  "tourTitle": "string",
  "travelDates": "string",
  "destinations": "string",
  "items": [
    {
      "description": "string",
      "paxOrQty": number,
      "rate": number,
      "amount": number
    }
  ],
  "discount": number,
  "notes": "string"
}`;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { prompt, apiKey, model, currentData } = body;

    if (!prompt && !currentData) {
      return NextResponse.json({ error: 'Please provide a tour description or itinerary notes.' }, { status: 400 });
    }

    const resolvedApiKey = apiKey || process.env.OPENROUTER_API_KEY;

    // If an OpenRouter API key is available, use OpenRouter!
    if (resolvedApiKey) {
      try {
        const selectedModel = model || 'google/gemini-2.5-flash';
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${resolvedApiKey.trim()}`,
            'HTTP-Referer': 'https://www.oceanwaytours.com',
            'X-Title': 'OceanWay Tours Invoice AI',
          },
          body: JSON.stringify({
            model: selectedModel,
            messages: [
              { role: 'system', content: SYSTEM_PROMPT },
              {
                role: 'user',
                content: `Please generate an invoice JSON based on this tour request:\n\n${prompt}\n\n${
                  currentData ? `Current draft data:\n${JSON.stringify(currentData)}` : ''
                }`,
              },
            ],
            response_format: { type: 'json_object' },
            temperature: 0.4,
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          const errMsg = errData?.error?.message || `OpenRouter API error (${response.status})`;
          return NextResponse.json({ error: errMsg }, { status: response.status });
        }

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;
        if (!content) {
          throw new Error('Empty response received from OpenRouter AI.');
        }

        let parsed;
        try {
          parsed = JSON.parse(content);
        } catch {
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            parsed = JSON.parse(jsonMatch[0]);
          } else {
            throw new Error('Failed to parse AI JSON response.');
          }
        }

        return NextResponse.json({ success: true, data: parsed, model: selectedModel });
      } catch (openRouterErr: any) {
        console.error('OpenRouter call error:', openRouterErr);
        return NextResponse.json(
          { error: openRouterErr?.message || 'OpenRouter connection failed. Please check your API key.' },
          { status: 502 }
        );
      }
    }

    // Built-in intelligent generator when no API key is provided yet
    const parsedData = generateLocalItinerary(prompt || '');
    return NextResponse.json({
      success: true,
      data: parsedData,
      isLocal: true,
      message: 'Generated using built-in smart template. Connect your OpenRouter key for custom multi-model AI.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Failed to process AI request.' }, { status: 500 });
  }
}

function generateLocalItinerary(text: string) {
  const lower = text.toLowerCase();
  
  // Extract pax
  let pax = 2;
  const paxMatch = text.match(/(\d+)\s*(pax|people|persons|adults|guests)/i);
  if (paxMatch) pax = parseInt(paxMatch[1], 10) || 2;

  // Extract days
  let days = 10;
  const daysMatch = text.match(/(\d+)\s*(days|day|nights|night)/i);
  if (daysMatch) days = parseInt(daysMatch[1], 10) || 10;

  // Destination detection
  let title = `${days}-Day Bespoke Tropical Sri Lanka Private Tour`;
  let route = 'Negombo → Sigiriya → Kandy → Nuwara Eliya → Yala → Mirissa → Galle';

  if (lower.includes('thailand') || lower.includes('bangkok') || lower.includes('phuket')) {
    title = `${days}-Day Thailand Splendors & Beach Escape`;
    route = 'Bangkok → Chiang Mai → Phuket → Phi Phi Islands';
  } else if (lower.includes('nepal') || lower.includes('kathmandu') || lower.includes('pokhara')) {
    title = `${days}-Day Himalayan Heights & Cultural Nepal Tour`;
    route = 'Kathmandu → Nagarkot → Pokhara → Chitwan National Park';
  } else if (lower.includes('india') || lower.includes('rajasthan') || lower.includes('jaipur')) {
    title = `${days}-Day Golden Triangle & Heritage India Tour`;
    route = 'Delhi → Agra (Taj Mahal) → Jaipur → Udaipur';
  }

  // Calculate pricing based on days & pax
  const vehicleRate = Math.round(110 * days);
  const hotelRatePerNight = lower.includes('luxury') || lower.includes('5 star') ? 140 : 95;
  const hotelRate = Math.round(hotelRatePerNight * (days - 1));

  return {
    guestName: 'Valued International Guest',
    guestCountry: lower.includes('uk') ? 'United Kingdom' : lower.includes('australia') ? 'Australia' : lower.includes('germany') ? 'Germany' : 'United Kingdom',
    guestEmail: 'client.inquiry@oceanwaytours.com',
    guestPhone: '+44 7700 900123',
    paxCount: `${pax} Adults`,
    tourTitle: title,
    travelDates: `${days} Days / ${days - 1} Nights (Private Tailor-Made)`,
    destinations: route,
    items: [
      {
        description: `Dedicated Luxury Air-Conditioned Van + Chauffeur Guide for ${days} Days (Fuel, Tolls, Driver Lodging included)`,
        paxOrQty: 1,
        rate: vehicleRate,
        amount: vehicleRate,
      },
      {
        description: `Handpicked 4★/5★ Boutique Resort Accommodation (${days - 1} Nights, Daily Breakfast & Dinner)`,
        paxOrQty: pax,
        rate: hotelRate,
        amount: hotelRate * pax,
      },
      {
        description: 'VIP Airport Meet & Greet + Private Airport Roundtrip Transfers',
        paxOrQty: 1,
        rate: 120,
        amount: 120,
      },
      {
        description: 'Private 4x4 Wildlife Safari Jeep Excursion + Wildlife Department Entry Permits',
        paxOrQty: pax,
        rate: 110,
        amount: 110 * pax,
      },
    ],
    discount: 100,
    notes: '24/7 dedicated on-ground concierge assistance included throughout journey.',
  };
}
