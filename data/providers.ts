export type Provider = {
  id: string;
  name: string;
  color: string; // default color for subscription card
  iconUrl: string; // brand logo
  popular?: boolean;
};

export const providers: Provider[] = [
  {
    id: "aws",
    name: "Amazon AWS",
    color: "#FF9900",
    iconUrl: "https://cdn.simpleicons.org/amazonaws/FF9900",
    popular: true,
  },
  {
    id: "amex",
    name: "American Express",
    color: "#2E77BC",
    iconUrl: "https://cdn.simpleicons.org/americanexpress/2E77BC",
    popular: true,
  },
  {
    id: "applemusic",
    name: "Apple Music",
    color: "#111111",
    iconUrl: "https://cdn.simpleicons.org/applemusic/111111",
    popular: true,
  },
  {
    id: "att",
    name: "AT&T",
    color: "#FF6A00",
    iconUrl: "https://cdn.simpleicons.org/atandt/FF6A00",
    popular: true,
  },
  {
    id: "boa",
    name: "Bank of America",
    color: "#0B4EA2",
    iconUrl: "https://cdn.simpleicons.org/bankofamerica/0B4EA2",
    popular: true,
  },
  {
    id: "basecamp",
    name: "Basecamp",
    color: "#4CAF50",
    iconUrl: "https://cdn.simpleicons.org/basecamp/4CAF50",
    popular: true,
  },
  {
    id: "creativecloud",
    name: "Creative Cloud",
    color: "#FF0000",
    iconUrl: "https://cdn.simpleicons.org/adobecreativecloud/FF0000",
    popular: true,
  },

  // your earlier samples
  {
    id: "netflix",
    name: "Netflix",
    color: "#E50914",
    iconUrl: "https://cdn.simpleicons.org/netflix/E50914",
    popular: true,
  },
  {
    id: "spotify",
    name: "Spotify",
    color: "#1DB954",
    iconUrl: "https://cdn.simpleicons.org/spotify/1DB954",
    popular: true,
  },
  {
    id: "psplus",
    name: "PlayStation Plus",
    color: "#003791",
    iconUrl: "https://cdn.simpleicons.org/playstation/003791",
    popular: true,
  },
  {
    id: "prime",
    name: "Amazon Prime",
    color: "#00A8E1",
    iconUrl: "https://cdn.simpleicons.org/amazonprime/00A8E1",
    popular: true,
  },
];
