#!/bin/bash
# Post-DNS-flip verification: run after A-record points to 185.228.139.207
echo "=== DNS ==="
nslookup albion-consult.com 2>/dev/null | grep -A1 "Name\|Addresses" | tail -2
echo "=== HTTPS + cert ==="
curl -s -o /dev/null -w "homepage: %{http_code} in %{time_total}s\n" --max-time 30 "https://albion-consult.com/"
echo "=== redirects (expect 301 to new paths) ==="
for p in /guardianship /team-4 /our-philosophy /ru/guardianship /ru/team-4 /tuition; do
  loc=$(curl -s -o /dev/null -w "%{redirect_url}" --max-time 15 "https://albion-consult.com$p")
  code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 15 "https://albion-consult.com$p")
  echo "$p -> $code $loc"
done
echo "=== key pages 200 ==="
for p in / /ru/ /private-schools/ /university-admissions/ /team/ /blog/ /apply/ /ru/anketa/; do
  code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 15 "https://albion-consult.com$p")
  echo "$p -> $code"
done
echo "=== seo files ==="
curl -s --max-time 15 "https://albion-consult.com/robots.txt" | head -3
curl -s -o /dev/null -w "sitemap: %{http_code}\n" --max-time 15 "https://albion-consult.com/sitemap.xml"
