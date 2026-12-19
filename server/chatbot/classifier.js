const rules = require("./rules");

const normalize = (t) =>
  t.toLowerCase().replace(/[^\w\s']/g, " ").replace(/\s+/g, " ").trim();

const classify = (message, user) => {
  const text = normalize(message);
  for (const rule of rules) {
    if (rule.roles && !rule.roles.includes(user.role)) continue;
    if (rule.patterns.some((p) => p.test(text))) return rule;
  }
  return null;
};

module.exports = { classify };