import { defineTokens } from "@pandacss/dev"

export const colors = defineTokens.colors({
  transparent: {
    value: "transparent",
  },
  current: {
    value: "currentColor",
  },
  black: {
    value: "#09090B",
  },
  white: {
    value: "#FFFFFF",
  },
  whiteAlpha: {
    "25": {
      value: "rgba(255, 255, 255, 0.02)",
    },
    "50": {
      value: "rgba(255, 255, 255, 0.04)",
    },
    "100": {
      value: "rgba(255, 255, 255, 0.06)",
    },
    "200": {
      value: "rgba(255, 255, 255, 0.08)",
    },
    "300": {
      value: "rgba(255, 255, 255, 0.16)",
    },
    "400": {
      value: "rgba(255, 255, 255, 0.24)",
    },
    "500": {
      value: "rgba(255, 255, 255, 0.36)",
    },
    "600": {
      value: "rgba(255, 255, 255, 0.48)",
    },
    "700": {
      value: "rgba(255, 255, 255, 0.64)",
    },
    "800": {
      value: "rgba(255, 255, 255, 0.80)",
    },
    "900": {
      value: "rgba(255, 255, 255, 0.92)",
    },
    "950": {
      value: "rgba(255, 255, 255, 0.95)",
    },
    "975": {
      value: "rgba(255, 255, 255, 0.975)",
    },
  },
  blackAlpha: {
    "25": {
      value: "rgba(0, 0, 0, 0.02)",
    },
    "50": {
      value: "rgba(0, 0, 0, 0.04)",
    },
    "100": {
      value: "rgba(0, 0, 0, 0.06)",
    },
    "200": {
      value: "rgba(0, 0, 0, 0.08)",
    },
    "300": {
      value: "rgba(0, 0, 0, 0.16)",
    },
    "400": {
      value: "rgba(0, 0, 0, 0.24)",
    },
    "500": {
      value: "rgba(0, 0, 0, 0.36)",
    },
    "600": {
      value: "rgba(0, 0, 0, 0.48)",
    },
    "700": {
      value: "rgba(0, 0, 0, 0.64)",
    },
    "800": {
      value: "rgba(0, 0, 0, 0.80)",
    },
    "900": {
      value: "rgba(0, 0, 0, 0.92)",
    },
    "950": {
      value: "rgba(0, 0, 0, 0.95)",
    },
    "975": {
      value: "rgba(0, 0, 0, 0.975)",
    },
  },
  gray: {
    "25": {
      DEFAULT: {
        value: "#fcfcfc",
      },
      alpha: {
        value: "transparent",
      },
    },
    "50": {
      DEFAULT: {
        value: "#fafafa",
      },
      alpha: {
        value: "rgba(2, 2, 2, 0.008)",
      },
    },
    "100": {
      DEFAULT: {
        value: "#f4f4f5",
      },
      alpha: {
        value: "rgba(2, 2, 33, 0.032)",
      },
    },
    "200": {
      DEFAULT: {
        value: "#e4e4e7",
      },
      alpha: {
        value: "rgba(2, 2, 33, 0.096)",
      },
    },
    "300": {
      DEFAULT: {
        value: "#d4d4d8",
      },
      alpha: {
        value: "rgba(0, 0, 26, 0.159)",
      },
    },
    "400": {
      DEFAULT: {
        value: "#a1a1aa",
      },
      alpha: {
        value: "rgba(1, 1, 25, 0.362)",
      },
    },
    "500": {
      DEFAULT: {
        value: "#71717a",
      },
      alpha: {
        value: "rgba(0, 0, 16, 0.552)",
      },
    },
    "600": {
      DEFAULT: {
        value: "#52525b",
      },
      alpha: {
        value: "rgba(231, 231, 255, 0.317)",
      },
    },
    "700": {
      DEFAULT: {
        value: "#3f3f46",
      },
      alpha: {
        value: "rgba(230, 230, 254, 0.23)",
      },
    },
    "800": {
      DEFAULT: {
        value: "#27272a",
      },
      alpha: {
        value: "rgba(243, 243, 254, 0.113)",
      },
    },
    "900": {
      DEFAULT: {
        value: "#18181b",
      },
      alpha: {
        value: "rgba(233, 233, 255, 0.05)",
      },
    },
    "950": {
      DEFAULT: {
        value: "#111113",
      },
      alpha: {
        value: "rgba(248, 248, 250, 0.017)",
      },
    },
    "975": {
      DEFAULT: {
        value: "#0d0d0f",
      },
      alpha: {
        value: "transparent",
      },
    },
  },
  red: {
    "25": {
      DEFAULT: {
        value: "#fef8f8",
      },
      alpha: {
        value: "rgba(255, 246, 246, 0.667)",
      },
    },
    "50": {
      DEFAULT: {
        value: "#fef2f2",
      },
      alpha: {
        value: "rgba(255, 237, 237, 0.667)",
      },
    },
    "100": {
      DEFAULT: {
        value: "#fee2e2",
      },
      alpha: {
        value: "rgba(255, 213, 213, 0.667)",
      },
    },
    "200": {
      DEFAULT: {
        value: "#fecaca",
      },
      alpha: {
        value: "rgba(255, 177, 177, 0.667)",
      },
    },
    "300": {
      DEFAULT: {
        value: "#fca5a5",
      },
      alpha: {
        value: "rgba(252, 1, 1, 0.346)",
      },
    },
    "400": {
      DEFAULT: {
        value: "#f87171",
      },
      alpha: {
        value: "rgba(245, 0, 0, 0.552)",
      },
    },
    "500": {
      DEFAULT: {
        value: "#ef4444",
      },
      alpha: {
        value: "rgba(234, 0, 0, 0.731)",
      },
    },
    "600": {
      DEFAULT: {
        value: "#dc2626",
      },
      alpha: {
        value: "rgba(255, 42, 42, 0.856)",
      },
    },
    "700": {
      DEFAULT: {
        value: "#991919",
      },
      alpha: {
        value: "rgba(255, 34, 32, 0.579)",
      },
    },
    "800": {
      DEFAULT: {
        value: "#511111",
      },
      alpha: {
        value: "rgba(255, 27, 22, 0.281)",
      },
    },
    "900": {
      DEFAULT: {
        value: "#300c0c",
      },
      alpha: {
        value: "rgba(188, 8, 0, 0.2)",
      },
    },
    "950": {
      DEFAULT: {
        value: "#1f0808",
      },
      alpha: {
        value: "rgba(52, 2, 0, 0.467)",
      },
    },
    "975": {
      DEFAULT: {
        value: "#14080a",
      },
      alpha: {
        value: "rgba(31, 0, 2, 0.385)",
      },
    },
  },
  orange: {
    "25": {
      DEFAULT: {
        value: "#fffbf6",
      },
      alpha: {
        value: "rgba(255, 251, 246, 1)",
      },
    },
    "50": {
      DEFAULT: {
        value: "#fff7ed",
      },
      alpha: {
        value: "rgba(255, 247, 237, 1)",
      },
    },
    "100": {
      DEFAULT: {
        value: "#ffedd5",
      },
      alpha: {
        value: "rgba(255, 237, 213, 1)",
      },
    },
    "200": {
      DEFAULT: {
        value: "#fed7aa",
      },
      alpha: {
        value: "rgba(255, 197, 129, 0.667)",
      },
    },
    "300": {
      DEFAULT: {
        value: "#fdba74",
      },
      alpha: {
        value: "rgba(254, 130, 0, 0.54)",
      },
    },
    "400": {
      DEFAULT: {
        value: "#fb923c",
      },
      alpha: {
        value: "rgba(251, 113, 0, 0.762)",
      },
    },
    "500": {
      DEFAULT: {
        value: "#f97316",
      },
      alpha: {
        value: "rgba(249, 102, 0, 0.913)",
      },
    },
    "600": {
      DEFAULT: {
        value: "#ea580c",
      },
      alpha: {
        value: "rgba(255, 95, 12, 0.914)",
      },
    },
    "700": {
      DEFAULT: {
        value: "#92310a",
      },
      alpha: {
        value: "rgba(255, 78, 6, 0.55)",
      },
    },
    "800": {
      DEFAULT: {
        value: "#6c2710",
      },
      alpha: {
        value: "rgba(255, 79, 18, 0.393)",
      },
    },
    "900": {
      DEFAULT: {
        value: "#3b1106",
      },
      alpha: {
        value: "rgba(90, 20, 0, 0.6)",
      },
    },
    "950": {
      DEFAULT: {
        value: "#220a04",
      },
      alpha: {
        value: "rgba(42, 9, 0, 0.734)",
      },
    },
    "975": {
      DEFAULT: {
        value: "#160a08",
      },
      alpha: {
        value: "rgba(32, 7, 0, 0.467)",
      },
    },
  },
  yellow: {
    "25": {
      DEFAULT: {
        value: "#fefef4",
      },
      alpha: {
        value: "rgba(255, 255, 240, 0.667)",
      },
    },
    "50": {
      DEFAULT: {
        value: "#fefce8",
      },
      alpha: {
        value: "rgba(255, 252, 222, 0.667)",
      },
    },
    "100": {
      DEFAULT: {
        value: "#fef9c3",
      },
      alpha: {
        value: "rgba(255, 248, 167, 0.667)",
      },
    },
    "200": {
      DEFAULT: {
        value: "#fef08a",
      },
      alpha: {
        value: "rgba(255, 234, 81, 0.667)",
      },
    },
    "300": {
      DEFAULT: {
        value: "#fde047",
      },
      alpha: {
        value: "rgba(253, 213, 0, 0.719)",
      },
    },
    "400": {
      DEFAULT: {
        value: "#facc15",
      },
      alpha: {
        value: "rgba(250, 200, 0, 0.917)",
      },
    },
    "500": {
      DEFAULT: {
        value: "#eab308",
      },
      alpha: {
        value: "rgba(233, 177, 0, 0.969)",
      },
    },
    "600": {
      DEFAULT: {
        value: "#ca8a04",
      },
      alpha: {
        value: "rgba(255, 173, 1, 0.781)",
      },
    },
    "700": {
      DEFAULT: {
        value: "#845209",
      },
      alpha: {
        value: "rgba(255, 153, 3, 0.492)",
      },
    },
    "800": {
      DEFAULT: {
        value: "#713f12",
      },
      alpha: {
        value: "rgba(255, 134, 22, 0.414)",
      },
    },
    "900": {
      DEFAULT: {
        value: "#422006",
      },
      alpha: {
        value: "rgba(101, 45, 0, 0.6)",
      },
    },
    "950": {
      DEFAULT: {
        value: "#281304",
      },
      alpha: {
        value: "rgba(50, 21, 0, 0.734)",
      },
    },
    "975": {
      DEFAULT: {
        value: "#180e08",
      },
      alpha: {
        value: "rgba(37, 15, 0, 0.467)",
      },
    },
  },
  green: {
    "25": {
      DEFAULT: {
        value: "#f8fefa",
      },
      alpha: {
        value: "rgba(246, 255, 249, 0.667)",
      },
    },
    "50": {
      DEFAULT: {
        value: "#f0fdf4",
      },
      alpha: {
        value: "rgba(216, 255, 228, 0.334)",
      },
    },
    "100": {
      DEFAULT: {
        value: "#dcfce7",
      },
      alpha: {
        value: "rgba(0, 252, 87, 0.127)",
      },
    },
    "200": {
      DEFAULT: {
        value: "#bbf7d0",
      },
      alpha: {
        value: "rgba(0, 233, 81, 0.258)",
      },
    },
    "300": {
      DEFAULT: {
        value: "#86efac",
      },
      alpha: {
        value: "rgba(0, 224, 81, 0.469)",
      },
    },
    "400": {
      DEFAULT: {
        value: "#4ade80",
      },
      alpha: {
        value: "rgba(0, 210, 77, 0.707)",
      },
    },
    "500": {
      DEFAULT: {
        value: "#22c55e",
      },
      alpha: {
        value: "rgba(0, 188, 70, 0.866)",
      },
    },
    "600": {
      DEFAULT: {
        value: "#16a34a",
      },
      alpha: {
        value: "rgba(28, 255, 110, 0.62)",
      },
    },
    "700": {
      DEFAULT: {
        value: "#116932",
      },
      alpha: {
        value: "rgba(23, 254, 107, 0.381)",
      },
    },
    "800": {
      DEFAULT: {
        value: "#124a28",
      },
      alpha: {
        value: "rgba(33, 254, 114, 0.253)",
      },
    },
    "900": {
      DEFAULT: {
        value: "#042713",
      },
      alpha: {
        value: "rgba(0, 51, 21, 0.693)",
      },
    },
    "950": {
      DEFAULT: {
        value: "#03190c",
      },
      alpha: {
        value: "rgba(0, 29, 11, 0.77)",
      },
    },
    "975": {
      DEFAULT: {
        value: "#06110c",
      },
      alpha: {
        value: "rgba(0, 20, 9, 0.539)",
      },
    },
  },
  teal: {
    "25": {
      DEFAULT: {
        value: "#f8fefc",
      },
      alpha: {
        value: "rgba(246, 255, 252, 0.667)",
      },
    },
    "50": {
      DEFAULT: {
        value: "#f0fdfa",
      },
      alpha: {
        value: "rgba(216, 255, 246, 0.334)",
      },
    },
    "100": {
      DEFAULT: {
        value: "#ccfbf1",
      },
      alpha: {
        value: "rgba(1, 247, 194, 0.191)",
      },
    },
    "200": {
      DEFAULT: {
        value: "#99f6e4",
      },
      alpha: {
        value: "rgba(0, 237, 191, 0.393)",
      },
    },
    "300": {
      DEFAULT: {
        value: "#5eead4",
      },
      alpha: {
        value: "rgba(0, 223, 188, 0.627)",
      },
    },
    "400": {
      DEFAULT: {
        value: "#2dd4bf",
      },
      alpha: {
        value: "rgba(0, 203, 178, 0.822)",
      },
    },
    "500": {
      DEFAULT: {
        value: "#14b8a6",
      },
      alpha: {
        value: "rgba(0, 178, 159, 0.921)",
      },
    },
    "600": {
      DEFAULT: {
        value: "#0d9488",
      },
      alpha: {
        value: "rgba(13, 255, 232, 0.558)",
      },
    },
    "700": {
      DEFAULT: {
        value: "#0c5d56",
      },
      alpha: {
        value: "rgba(10, 255, 230, 0.331)",
      },
    },
    "800": {
      DEFAULT: {
        value: "#114240",
      },
      alpha: {
        value: "rgba(31, 254, 238, 0.22)",
      },
    },
    "900": {
      DEFAULT: {
        value: "#032726",
      },
      alpha: {
        value: "rgba(0, 47, 45, 0.77)",
      },
    },
    "950": {
      DEFAULT: {
        value: "#021716",
      },
      alpha: {
        value: "rgba(0, 25, 23, 0.847)",
      },
    },
    "975": {
      DEFAULT: {
        value: "#061010",
      },
      alpha: {
        value: "rgba(0, 19, 17, 0.539)",
      },
    },
  },
  blue: {
    "25": {
      DEFAULT: {
        value: "#f7faff",
      },
      alpha: {
        value: "rgba(247, 250, 255, 1)",
      },
    },
    "50": {
      DEFAULT: {
        value: "#eff6ff",
      },
      alpha: {
        value: "rgba(239, 246, 255, 1)",
      },
    },
    "100": {
      DEFAULT: {
        value: "#dbeafe",
      },
      alpha: {
        value: "rgba(203, 225, 255, 0.667)",
      },
    },
    "200": {
      DEFAULT: {
        value: "#bfdbfe",
      },
      alpha: {
        value: "rgba(161, 203, 255, 0.667)",
      },
    },
    "300": {
      DEFAULT: {
        value: "#a3cfff",
      },
      alpha: {
        value: "rgba(163, 207, 255, 1)",
      },
    },
    "400": {
      DEFAULT: {
        value: "#60a5fa",
      },
      alpha: {
        value: "rgba(0, 112, 249, 0.62)",
      },
    },
    "500": {
      DEFAULT: {
        value: "#3b82f6",
      },
      alpha: {
        value: "rgba(0, 93, 244, 0.766)",
      },
    },
    "600": {
      DEFAULT: {
        value: "#2563eb",
      },
      alpha: {
        value: "rgba(39, 107, 255, 0.917)",
      },
    },
    "700": {
      DEFAULT: {
        value: "#173da6",
      },
      alpha: {
        value: "rgba(29, 89, 255, 0.63)",
      },
    },
    "800": {
      DEFAULT: {
        value: "#1a3478",
      },
      alpha: {
        value: "rgba(43, 102, 255, 0.438)",
      },
    },
    "900": {
      DEFAULT: {
        value: "#14204a",
      },
      alpha: {
        value: "rgba(41, 90, 255, 0.246)",
      },
    },
    "950": {
      DEFAULT: {
        value: "#0c142e",
      },
      alpha: {
        value: "rgba(5, 67, 253, 0.13)",
      },
    },
    "975": {
      DEFAULT: {
        value: "#0a0e1c",
      },
      alpha: {
        value: "rgba(0, 17, 71, 0.231)",
      },
    },
  },
  cyan: {
    "25": {
      DEFAULT: {
        value: "#f6feff",
      },
      alpha: {
        value: "rgba(246, 254, 255, 1)",
      },
    },
    "50": {
      DEFAULT: {
        value: "#ecfeff",
      },
      alpha: {
        value: "rgba(236, 254, 255, 1)",
      },
    },
    "100": {
      DEFAULT: {
        value: "#cffafe",
      },
      alpha: {
        value: "rgba(185, 249, 255, 0.667)",
      },
    },
    "200": {
      DEFAULT: {
        value: "#a5f3fc",
      },
      alpha: {
        value: "rgba(1, 226, 252, 0.346)",
      },
    },
    "300": {
      DEFAULT: {
        value: "#67e8f9",
      },
      alpha: {
        value: "rgba(0, 218, 247, 0.592)",
      },
    },
    "400": {
      DEFAULT: {
        value: "#22d3ee",
      },
      alpha: {
        value: "rgba(0, 205, 236, 0.866)",
      },
    },
    "500": {
      DEFAULT: {
        value: "#06b6d4",
      },
      alpha: {
        value: "rgba(0, 180, 211, 0.977)",
      },
    },
    "600": {
      DEFAULT: {
        value: "#0891b2",
      },
      alpha: {
        value: "rgba(6, 207, 255, 0.68)",
      },
    },
    "700": {
      DEFAULT: {
        value: "#0c5c72",
      },
      alpha: {
        value: "rgba(11, 204, 255, 0.413)",
      },
    },
    "800": {
      DEFAULT: {
        value: "#134152",
      },
      alpha: {
        value: "rgba(34, 199, 254, 0.28)",
      },
    },
    "900": {
      DEFAULT: {
        value: "#072a38",
      },
      alpha: {
        value: "rgba(0, 76, 104, 0.462)",
      },
    },
    "950": {
      DEFAULT: {
        value: "#051b24",
      },
      alpha: {
        value: "rgba(0, 36, 49, 0.616)",
      },
    },
    "975": {
      DEFAULT: {
        value: "#071218",
      },
      alpha: {
        value: "rgba(0, 24, 34, 0.462)",
      },
    },
  },
  purple: {
    "25": {
      DEFAULT: {
        value: "#fcfaff",
      },
      alpha: {
        value: "rgba(252, 250, 255, 1)",
      },
    },
    "50": {
      DEFAULT: {
        value: "#faf5ff",
      },
      alpha: {
        value: "rgba(250, 245, 255, 1)",
      },
    },
    "100": {
      DEFAULT: {
        value: "#f3e8ff",
      },
      alpha: {
        value: "rgba(243, 232, 255, 1)",
      },
    },
    "200": {
      DEFAULT: {
        value: "#e9d5ff",
      },
      alpha: {
        value: "rgba(233, 213, 255, 1)",
      },
    },
    "300": {
      DEFAULT: {
        value: "#d8b4fe",
      },
      alpha: {
        value: "rgba(198, 144, 255, 0.667)",
      },
    },
    "400": {
      DEFAULT: {
        value: "#c084fc",
      },
      alpha: {
        value: "rgba(126, 0, 252, 0.477)",
      },
    },
    "500": {
      DEFAULT: {
        value: "#a855f7",
      },
      alpha: {
        value: "rgba(125, 0, 244, 0.663)",
      },
    },
    "600": {
      DEFAULT: {
        value: "#9333ea",
      },
      alpha: {
        value: "rgba(160, 55, 255, 0.913)",
      },
    },
    "700": {
      DEFAULT: {
        value: "#641ba3",
      },
      alpha: {
        value: "rgba(154, 36, 255, 0.617)",
      },
    },
    "800": {
      DEFAULT: {
        value: "#4a1772",
      },
      alpha: {
        value: "rgba(161, 37, 255, 0.413)",
      },
    },
    "900": {
      DEFAULT: {
        value: "#2f0553",
      },
      alpha: {
        value: "rgba(68, 0, 125, 0.616)",
      },
    },
    "950": {
      DEFAULT: {
        value: "#1a032e",
      },
      alpha: {
        value: "rgba(30, 0, 55, 0.77)",
      },
    },
    "975": {
      DEFAULT: {
        value: "#12061c",
      },
      alpha: {
        value: "rgba(22, 0, 39, 0.539)",
      },
    },
  },
  pink: {
    "25": {
      DEFAULT: {
        value: "#fef8fc",
      },
      alpha: {
        value: "rgba(255, 246, 252, 0.667)",
      },
    },
    "50": {
      DEFAULT: {
        value: "#fdf2f8",
      },
      alpha: {
        value: "rgba(255, 222, 240, 0.334)",
      },
    },
    "100": {
      DEFAULT: {
        value: "#fce7f3",
      },
      alpha: {
        value: "rgba(252, 2, 145, 0.084)",
      },
    },
    "200": {
      DEFAULT: {
        value: "#fbcfe8",
      },
      alpha: {
        value: "rgba(246, 1, 140, 0.179)",
      },
    },
    "300": {
      DEFAULT: {
        value: "#f9a8d4",
      },
      alpha: {
        value: "rgba(243, 1, 132, 0.334)",
      },
    },
    "400": {
      DEFAULT: {
        value: "#f472b6",
      },
      alpha: {
        value: "rgba(237, 0, 124, 0.548)",
      },
    },
    "500": {
      DEFAULT: {
        value: "#ec4899",
      },
      alpha: {
        value: "rgba(230, 0, 114, 0.715)",
      },
    },
    "600": {
      DEFAULT: {
        value: "#db2777",
      },
      alpha: {
        value: "rgba(255, 44, 137, 0.852)",
      },
    },
    "700": {
      DEFAULT: {
        value: "#a41752",
      },
      alpha: {
        value: "rgba(255, 29, 122, 0.624)",
      },
    },
    "800": {
      DEFAULT: {
        value: "#6d0e34",
      },
      alpha: {
        value: "rgba(255, 16, 108, 0.397)",
      },
    },
    "900": {
      DEFAULT: {
        value: "#45061f",
      },
      alpha: {
        value: "rgba(117, 0, 45, 0.539)",
      },
    },
    "950": {
      DEFAULT: {
        value: "#2c0514",
      },
      alpha: {
        value: "rgba(63, 0, 23, 0.616)",
      },
    },
    "975": {
      DEFAULT: {
        value: "#1a0710",
      },
      alpha: {
        value: "rgba(41, 0, 17, 0.462)",
      },
    },
  },
})
