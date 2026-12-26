
import re
import math
import ipaddress
import pandas as pd

from collections import Counter
from urllib.parse import urlparse, parse_qsl


POPULAR_TLDS = {
    "com", "org", "net", "edu", "gov",
    "in", "co", "uk", "io", "info"
}

SUSPICIOUS_EXTENSIONS = {
    ".exe", ".zip", ".scr", ".bat",
    ".cmd", ".msi", ".apk", ".sh"
}


def extract_features(url):
    url = str(url).strip()

    parsed = urlparse(
        url if "://" in url else "http://" + url
    )

    hostname = (parsed.hostname or "").lower()
    path = parsed.path or ""

    tld = hostname.split(".")[-1] if hostname else ""

    labels = hostname.split(".") if hostname else []

    domain_name = labels[-2] if len(labels) >= 2 else hostname

    subdomain_count = max(0, len(labels) - 2)

    try:
        ipaddress.ip_address(hostname)
        has_ip = 1
    except ValueError:
        has_ip = 0

    digits = sum(c.isdigit() for c in url)

    tokens = re.findall(r"[a-zA-Z0-9]+", url)

    char_counts = Counter(url)

    entropy = -sum(
        (count / len(url)) * math.log2(count / len(url))
        for count in char_counts.values()
    ) if url else 0

    lower_path = path.lower()

    features = {
        "url_length": len(url),
        "has_ip_address": has_ip,
        "dot_count": url.count("."),
        "https_flag": int(parsed.scheme.lower() == "https"),
        "url_entropy": entropy,
        "token_count": len(tokens),
        "subdomain_count": subdomain_count,
        "query_param_count": len(
            parse_qsl(parsed.query, keep_blank_values=True)
        ),
        "tld_length": len(tld),
        "path_length": len(path),
        "has_hyphen_in_domain": int("-" in hostname),
        "number_of_digits": digits,
        "tld_popularity": int(tld in POPULAR_TLDS),
        "suspicious_file_extension": int(
            any(lower_path.endswith(ext) for ext in SUSPICIOUS_EXTENSIONS)
        ),
        "domain_name_length": len(domain_name),
        "percentage_numeric_chars": (
            digits / len(url) * 100 if url else 0
        )
    }

    return features


def extract_dataset_features(urls):
    return pd.DataFrame([
        extract_features(url) for url in urls
    ])
