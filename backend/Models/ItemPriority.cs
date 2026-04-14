using System.Text.Json.Serialization;

namespace Api.Models;

/// <summary>
/// Priorité d’un item (stockée en base comme entier : 0, 1, 2).
/// </summary>
[JsonConverter(typeof(JsonStringEnumConverter))]
public enum ItemPriority
{
    Low = 0,
    Normal = 1,
    High = 2,
}
