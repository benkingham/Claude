export async function geocodeSuburb(suburb: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const query = encodeURIComponent(`${suburb}, VIC, Australia`)
    const url = `https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`
    const res = await fetch(url, {
      headers: { 'User-Agent': 'BridgePartnerFinder/1.0' },
    })
    const data = await res.json()
    if (data.length === 0) return null
    return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
  } catch {
    return null
  }
}
