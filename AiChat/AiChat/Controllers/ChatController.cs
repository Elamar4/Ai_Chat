using AiChat.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using System.Text.Json;
using System.Text;

namespace AiChat.Controllers
{
    public class ChatController : Controller
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly string _openAiKey;

        public ChatController(IHttpClientFactory httpClientFactory, IOptions<OpenAISettings> openAiOptions)
        {
            _httpClientFactory = httpClientFactory;
            _openAiKey = openAiOptions.Value.ApiKey;
        }
        [HttpGet]
        public IActionResult Chat()
        {
            return View();
        }
        [HttpPost]
        public async Task<IActionResult> Chat([FromBody] ChatMessage request)
        {
            if (string.IsNullOrWhiteSpace(request.UserMessage))
                return BadRequest("Message is empty");

            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Add("Authorization", $"Bearer {_openAiKey}");

            var requestBody = new
            {
                model = "gpt-3.5-turbo",
                messages = new[] { new { role = "user", content = request.UserMessage } }
            };

            var content = new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json");

            var response = await client.PostAsync("https://api.openai.com/v1/chat/completions", content);
            var responseString = await response.Content.ReadAsStringAsync();

            using var jsonDoc = JsonDocument.Parse(responseString);
            var botReply = jsonDoc.RootElement
                                   .GetProperty("choices")[0]
                                   .GetProperty("message")
                                   .GetProperty("content")
                                   .GetString();

            return Json(new { botReply }); 
        }

    }
}
