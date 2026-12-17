// Clash Party JavaScript 覆盖脚本

const RULE_MIRROR = "https://ghfast.top/https://raw.githubusercontent.com/";
const CUSTOM_RULES = "varcli/rules/main/";
const ACL4SSR = "ACL4SSR/ACL4SSR/master/Clash/";
const OPENCLASH_RULES = "Aethersailor/Custom_OpenClash_Rules/main/rule/";

const DIRECT = "🎯 全球直连";
const MANUAL = "🚀 手动选择";
const DAILY = "🌐 日常代理";
const SELF = "🌳 自建节点";
const FINAL = "🐟 漏网之鱼";

const RULE_SOURCES = [
  ["custom-direct", CUSTOM_RULES + "Custom_Direct.list"],
  ["custom-proxy", CUSTOM_RULES + "Custom_Proxy.list"],
  ["custom-ai", CUSTOM_RULES + "Custom_AI.list"],
  ["custom-developer", CUSTOM_RULES + "Custom_Developer.list"],
  ["custom-google", CUSTOM_RULES + "Custom_Google.list"],
  ["steam-cdn", OPENCLASH_RULES + "Steam_CDN_Classical.yaml", "yaml", 28800],
  ["china-ip", ACL4SSR + "ChinaIp.list"],
  ["china-domain", ACL4SSR + "ChinaDomain.list"],
  ["china-company-ip", ACL4SSR + "ChinaCompanyIp.list"],
  ["gfw", ACL4SSR + "ProxyGFWlist.list"],
  ["download", ACL4SSR + "Download.list"],
  ["nonstandard-port", OPENCLASH_RULES + "Custom_Port_Direct.yaml", "yaml", 28800]
];

function select(name, ...proxies) {
  return { name, type: "select", proxies };
}

function buildGroups() {
  return [
    // --- 基础出口 ---
    { ...select(MANUAL, SELF), "include-all": true },
    { ...select(DAILY, SELF, MANUAL), "include-all": true },
    select(DIRECT, "DIRECT"),

    // --- 节点池 ---
    {
      ...select("🏠 家庭内网", DIRECT),
      "include-all": true,
      filter: "(?i)(wireguard|wg|回家|home|路由器|内网|家庭)"
    },
    {
      name: SELF,
      type: "select",
      "include-all": true,
      filter: "(?i)^(?!.*(?:wireguard|wg|回家|home|路由器|内网|家庭)).*us-?[a-z](?:[|]|-vless)",
      "empty-fallback": "DIRECT"
    },

    // --- 应用策略 ---
    { ...select("🤖 AI服务", SELF, MANUAL), "include-all": true },
    { ...select("🧰 开发下载", DAILY, MANUAL, DIRECT), "include-all": true },
    { ...select("🐙 GitHub", MANUAL, SELF, DAILY, DIRECT), "include-all": true },
    select("🪟 微软服务", DIRECT, MANUAL, DAILY),
    select("🍎 苹果服务", DIRECT, MANUAL, DAILY),
    select("☁️ OneDrive", DIRECT, MANUAL, DAILY),
    { ...select("🔍 谷歌服务", MANUAL, DAILY, SELF), "include-all": true },
    { ...select("🔔 谷歌FCM", MANUAL, DAILY, SELF), "include-all": true },
    select("💳 PayPal", MANUAL, SELF, DIRECT),
    select("🛒 国外电商", MANUAL, SELF),

    // --- 流媒体、社交与 PT ---
    { ...select("📺 流媒体", DAILY, MANUAL), "include-all": true },
    { ...select("💬 聊天社交", DAILY, MANUAL), "include-all": true },
    select("🧲 PT站点", DIRECT, DAILY, MANUAL),

    // --- GFW 代理 ---
    { ...select("💢 GFW", DAILY, MANUAL), "include-all": true },

    // --- 游戏与测速 ---
    { ...select("🎮 游戏平台", DIRECT, DAILY, MANUAL), "include-all": true },
    { ...select("🚂 Steam", DIRECT, DAILY, MANUAL), "include-all": true },
    select("📊 测速工具", DIRECT, DAILY, MANUAL),

    // --- 兜底出口 ---
    select("🔌 非标端口", FINAL, DIRECT, MANUAL),
    select(FINAL, DIRECT, DAILY)
  ];
}

function main(config) {
  config["proxy-groups"] = buildGroups();
  config["rule-providers"] = {
    ...config["rule-providers"],
    ...Object.fromEntries(RULE_SOURCES.map(([name, source, format = "text", interval = 86400]) => [
      "varcli-" + name,
      {
        type: "http",
        behavior: "classical",
        format,
        url: RULE_MIRROR + source,
        path: "./ruleset/varcli-override/" + name + "." + (format === "yaml" ? "yaml" : "list"),
        interval
      }
    ]))
  };

  // === 分流规则 ===
  // 分流顺序与 template_online.ini 一致
  config.rules = [
    // --- 家庭内网与自定义规则 ---
    "IP-CIDR,172.30.123.0/24,🏠 家庭内网,no-resolve",
    "IP-CIDR,192.168.123.0/24,🏠 家庭内网,no-resolve",
    "GEOSITE,private,🎯 全球直连",
    "GEOIP,private,🎯 全球直连,no-resolve",
    "RULE-SET,varcli-custom-direct,🎯 全球直连",
    "RULE-SET,varcli-custom-proxy,🚀 手动选择",

    // --- 聊天、AI 与流媒体 ---
    "GEOSITE,telegram,💬 聊天社交",
    "GEOIP,telegram,💬 聊天社交,no-resolve",
    "GEOSITE,whatsapp,💬 聊天社交",
    "GEOSITE,discord,💬 聊天社交",
    "GEOSITE,talkatone,💬 聊天社交",
    "GEOSITE,twitter,💬 聊天社交",
    "GEOIP,twitter,💬 聊天社交,no-resolve",
    "GEOSITE,reddit,💬 聊天社交",
    "RULE-SET,varcli-custom-ai,🤖 AI服务",
    "GEOSITE,youtube,📺 流媒体",
    "GEOSITE,netflix,📺 流媒体",
    "GEOIP,netflix,📺 流媒体,no-resolve",
    "GEOSITE,disney,📺 流媒体",
    "GEOSITE,tiktok,📺 流媒体",
    "GEOSITE,apple-tvplus,📺 流媒体",
    "GEOSITE,hbo,📺 流媒体",
    "GEOSITE,primevideo,📺 流媒体",
    "GEOSITE,bahamut,📺 流媒体",
    "GEOSITE,spotify,📺 流媒体",

    // --- 开发下载与常用服务 ---
    "RULE-SET,varcli-custom-developer,🧰 开发下载",
    "GEOSITE,github,🐙 GitHub",
    "GEOSITE,docker,🧰 开发下载",
    "GEOSITE,cloudflare,🧰 开发下载",
    "GEOSITE,onedrive,☁️ OneDrive",
    "GEOSITE,microsoft,🪟 微软服务",
    "GEOSITE,apple,🍎 苹果服务",
    "GEOSITE,category-dev,🧰 开发下载",
    "GEOSITE,googlefcm,🔔 谷歌FCM",
    "RULE-SET,varcli-custom-google,🔍 谷歌服务",
    "GEOSITE,google-cn,🎯 全球直连",
    "GEOSITE,google,🔍 谷歌服务",
    "RULE-SET,varcli-steam-cdn,🎯 全球直连",
    "GEOSITE,category-social-media-!cn,💬 聊天社交",

    // --- 国内直连与其他应用 ---
    "GEOSITE,category-games@cn,🎯 全球直连",
    "GEOSITE,category-game-platforms-download,🎯 全球直连",
    "GEOSITE,category-public-tracker,🎯 全球直连",
    "RULE-SET,varcli-china-ip,🎯 全球直连",
    "RULE-SET,varcli-china-domain,🎯 全球直连",
    "RULE-SET,varcli-china-company-ip,🎯 全球直连",
    "GEOSITE,category-emby,📺 流媒体",
    "GEOSITE,category-entertainment,📺 流媒体",
    "GEOSITE,steam,🚂 Steam",
    "GEOSITE,category-games,🎮 游戏平台",
    "GEOSITE,paypal,💳 PayPal",
    "GEOSITE,category-ecommerce,🛒 国外电商",

    // --- 测速与 PT、GFW、直连和最终兜底 ---
    "GEOIP,google,🔍 谷歌服务,no-resolve",
    "GEOSITE,category-speedtest,📊 测速工具",
    "GEOSITE,category-pt,🧲 PT站点",
    "RULE-SET,varcli-gfw,💢 GFW",
    "GEOSITE,gfw,💢 GFW",
    "RULE-SET,varcli-download,🎯 全球直连",
    "GEOIP,cn,🎯 全球直连,no-resolve",
    "GEOSITE,cn,🎯 全球直连",
    "RULE-SET,varcli-nonstandard-port,🔌 非标端口",
    "MATCH,🐟 漏网之鱼"
  ];

  delete config["global-client-fingerprint"];
  config.mode = "rule";
  config.ipv6 = true;
  config["unified-delay"] = true;
  config["tcp-concurrent"] = true;
  return config;
}
