// Server-side function: the API key never goes to the browser.
export default async function (request) {
    var name = new URL(request.url).searchParams.get("name") || "";
    name = name.trim();
    if (!name || name.length > 100) {
        return Response.json({ error: "Enter a valid country name." }, { status: 400 });
    }
    var key = process.env.REST_COUNTRIES_API_KEY;
    if (!key) {
        return Response.json({ error: "REST Countries API key is not configured in Netlify." }, { status: 503 });
    }
    var web = "https://api.restcountries.com/countries/v5/name?q=" + encodeURIComponent(name)
        + "&limit=25&response_fields=names.common,names.official,capitals,population,region,area.kilometers,languages,coordinates,flag.url_png,flag.url_svg";
    try {
        var response = await fetch(web, {
            headers: { Authorization: "Bearer " + key }
        });
        if (!response.ok) {
            var message = "Country API is temporarily unavailable.";
            if (response.status == 401 || response.status == 403) {
                message = "Check the REST Countries API key and account permissions.";
            }
            if (response.status == 429) {
                message = "Country API request limit reached. Try again later.";
            }
            return Response.json({ error: message }, { status: 502 });
        }
        var data = await response.json();
        if (!Array.isArray(data.data?.objects)) {
            return Response.json({ error: "Unexpected country API response." }, { status: 502 });
        }
        return Response.json(data.data.objects, {
            headers: { "Netlify-CDN-Cache-Control": "public, s-maxage=3600" }
        });
    } catch (error) {
        return Response.json({ error: "Unable to connect to REST Countries." }, { status: 502 });
    }
}
