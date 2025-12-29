export default {
  async fetch(req) {
    if (req.method !== "POST") {
      return new Response("Only POST allowed", { status: 405 });
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return new Response("Invalid JSON", { status: 400 });
    }

    const { club, player } = body;

    if (!club || !player) {
      return new Response("Missing club or player", { status: 400 });
    }

    const headline = `${club.toUpperCase()} ${player.toUpperCase()} İLE İLGİLENİYOR!`;

    // 📰 HABER
    const textRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: `${headline} başlıklı kısa transfer haberi yaz.`
          }
        ]
      })
    });

    const textData = await textRes.json();

    // 🖼️ GÖRSEL
    const imgRes = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-image-1",
        prompt: `Instagram football transfer post: ${headline}`,
        size: "1024x1024"
      })
    });

    const imgData = await imgRes.json();

    return new Response(JSON.stringify({
      news: textData.choices[0].message.content,
      image: imgData.data[0].url
    }), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      }
    });
  }
};
