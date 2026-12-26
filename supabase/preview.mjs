// Pass the existing signed-in supabase-js client. Only the Edge Function has the Cloudy key.
export async function simulateEmail(supabase, template, eventId) {
  const { data, error } = await supabase.functions.invoke('cloudy-preview', {
    body: { template, eventId }
  })
  if (error || data?.status !== 'simulated' || data?.credits_used !== 0 ||
      data?.email?.to !== 'reader@example.com' || !data.email.html || !data.email.text) {
    throw new Error('Cloudy preview unavailable')
  }
  return data
}
