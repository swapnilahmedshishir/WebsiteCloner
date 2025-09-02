import React, { useState } from "react";
import {
  Copy,
  Download,
  Globe,
  Code,
  Eye,
  Loader,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

const WebsiteCloner = () => {
  const [url, setUrl] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedCode, setExtractedCode] = useState({
    html: "",
    css: "",
    js: "",
  });
  const [currentStep, setCurrentStep] = useState("");
  const [sections, setSections] = useState([]);
  const [error, setError] = useState("");

  // Multiple CORS proxy services for better reliability
  const corsProxies = [
    "https://api.allorigins.win/get?url=",
    "https://corsproxy.io/?",
    "https://cors-anywhere.herokuapp.com/",
    "https://thingproxy.freeboard.io/fetch/",
  ];

  // Advanced website analysis with multiple proxy fallback
  const analyzeWebsite = async (targetUrl) => {
    let lastError = "";

    for (let i = 0; i < corsProxies.length; i++) {
      try {
        setError("");
        setCurrentStep(`🌐 Attempting to load website (Method ${i + 1})...`);

        const proxyUrl = corsProxies[i];
        let fullUrl;
        let response;
        let htmlContent;

        // Different proxy services have different URL formats
        if (proxyUrl.includes("allorigins")) {
          fullUrl = proxyUrl + encodeURIComponent(targetUrl);
          response = await fetch(fullUrl);
          const data = await response.json();
          if (!data.contents) throw new Error("No content received");
          htmlContent = data.contents;
        } else if (proxyUrl.includes("corsproxy.io")) {
          fullUrl = proxyUrl + encodeURIComponent(targetUrl);
          response = await fetch(fullUrl);
          htmlContent = await response.text();
        } else {
          fullUrl = proxyUrl + targetUrl;
          response = await fetch(fullUrl);
          htmlContent = await response.text();
        }

        if (!htmlContent) throw new Error("Empty response");

        setCurrentStep("🔍 Parsing HTML structure...");

        // Create a virtual DOM to parse the HTML
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlContent, "text/html");

        // Check if parsing was successful
        if (!doc.body) {
          throw new Error("Invalid HTML structure");
        }

        setCurrentStep("🎨 Extracting CSS styles...");

        // Extract CSS with better error handling
        let extractedCSS = await extractCSS(doc, targetUrl, proxyUrl);

        setCurrentStep("🔧 Extracting JavaScript...");

        // Extract JavaScript
        let extractedJS = extractJS(doc);

        setCurrentStep("🏗️ Building clean HTML structure...");

        // Build clean HTML
        const cleanHTML = buildCleanHTML(doc);

        setCurrentStep("📋 Analyzing page sections...");

        // Detect sections
        const detectedSections = detectSections(doc);
        setSections(detectedSections);

        setCurrentStep("✨ Finalizing code generation...");

        // Set the extracted code
        setExtractedCode({
          html: cleanHTML,
          css: extractedCSS,
          js: extractedJS,
        });

        setCurrentStep("✅ Website successfully cloned!");
        return; // Success - exit the loop
      } catch (err) {
        console.error(`Proxy ${i + 1} failed:`, err);
        lastError = err.message;

        if (i === corsProxies.length - 1) {
          // All proxies failed, try direct iframe method
          setCurrentStep("🔄 Trying alternative extraction method...");
          await tryIframeMethod(targetUrl);
          return;
        }
      }
    }

    throw new Error(lastError || "All proxy methods failed");
  };

  // Alternative method using iframe
  const tryIframeMethod = async (targetUrl) => {
    try {
      setCurrentStep("🖼️ Using iframe inspection method...");

      // Create a hidden iframe to load the website
      const iframe = document.createElement("iframe");
      iframe.style.display = "none";
      iframe.src = targetUrl;
      document.body.appendChild(iframe);

      // Wait for iframe to load
      await new Promise((resolve, reject) => {
        iframe.onload = resolve;
        iframe.onerror = reject;
        setTimeout(() => reject(new Error("Iframe timeout")), 10000);
      });

      try {
        const iframeDoc =
          iframe.contentDocument || iframe.contentWindow.document;

        if (!iframeDoc) {
          throw new Error("Cannot access iframe content due to CORS");
        }

        // Extract from iframe
        setCurrentStep("✨ Extracting content from iframe...");

        const extractedCSS = extractCSSFromDoc(iframeDoc);
        const extractedJS = extractJS(iframeDoc);
        const cleanHTML = buildCleanHTML(iframeDoc);
        const detectedSections = detectSections(iframeDoc);

        setSections(detectedSections);
        setExtractedCode({
          html: cleanHTML,
          css: extractedCSS,
          js: extractedJS,
        });

        setCurrentStep("✅ Website successfully cloned via iframe!");
      } finally {
        document.body.removeChild(iframe);
      }
    } catch (err) {
      // Final fallback - generate template based on URL
      setCurrentStep("🎯 Generating website template...");
      await generateTemplate(targetUrl);
    }
  };

  // Generate template when all methods fail
  const generateTemplate = async (targetUrl) => {
    const domain = new URL(targetUrl).hostname;

    setCurrentStep("🎨 Creating website template based on URL...");

    const templateHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${domain.charAt(0).toUpperCase() + domain.slice(1)} Clone</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <header class="header">
        <nav class="navbar">
            <div class="nav-brand">
                <h1>${domain}</h1>
            </div>
            <ul class="nav-menu">
                <li><a href="#home">Home</a></li>
                <li><a href="#about">About</a></li>
                <li><a href="#services">Services</a></li>
                <li><a href="#contact">Contact</a></li>
            </ul>
        </nav>
    </header>

    <main>
        <section class="hero">
            <div class="hero-content">
                <h1>Welcome to ${domain}</h1>
                <p>This is a template structure for ${targetUrl}</p>
                <button class="cta-button">Get Started</button>
            </div>
        </section>

        <section class="content">
            <div class="container">
                <h2>About Us</h2>
                <p>Content from ${domain} would appear here.</p>
                
                <div class="features">
                    <div class="feature">
                        <h3>Feature 1</h3>
                        <p>Description of feature 1</p>
                    </div>
                    <div class="feature">
                        <h3>Feature 2</h3>
                        <p>Description of feature 2</p>
                    </div>
                    <div class="feature">
                        <h3>Feature 3</h3>
                        <p>Description of feature 3</p>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <footer class="footer">
        <p>&copy; 2024 ${domain}. Template generated by Website Cloner.</p>
    </footer>

    <script src="script.js"></script>
</body>
</html>`;

    const templateCSS = `/* Website Template for ${domain} */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
    line-height: 1.6;
    color: #333;
}

.header {
    background: #fff;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    position: fixed;
    top: 0;
    width: 100%;
    z-index: 1000;
}

.navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 5%;
    max-width: 1200px;
    margin: 0 auto;
}

.nav-brand h1 {
    color: #2c3e50;
    font-size: 1.5rem;
}

.nav-menu {
    display: flex;
    list-style: none;
    gap: 2rem;
}

.nav-menu a {
    text-decoration: none;
    color: #333;
    font-weight: 500;
    transition: color 0.3s;
}

.nav-menu a:hover {
    color: #3498db;
}

.hero {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 8rem 5% 4rem;
    text-align: center;
    margin-top: 70px;
}

.hero-content h1 {
    font-size: 3rem;
    margin-bottom: 1rem;
    font-weight: 700;
}

.hero-content p {
    font-size: 1.2rem;
    margin-bottom: 2rem;
    opacity: 0.9;
}

.cta-button {
    background: #e74c3c;
    color: white;
    border: none;
    padding: 1rem 2rem;
    font-size: 1.1rem;
    border-radius: 50px;
    cursor: pointer;
    transition: all 0.3s;
}

.cta-button:hover {
    background: #c0392b;
    transform: translateY(-2px);
}

.content {
    padding: 4rem 5%;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
}

.content h2 {
    text-align: center;
    margin-bottom: 3rem;
    font-size: 2.5rem;
    color: #2c3e50;
}

.features {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 2rem;
    margin-top: 3rem;
}

.feature {
    background: white;
    padding: 2rem;
    border-radius: 10px;
    box-shadow: 0 5px 20px rgba(0,0,0,0.1);
    text-align: center;
    transition: transform 0.3s;
}

.feature:hover {
    transform: translateY(-5px);
}

.feature h3 {
    color: #3498db;
    margin-bottom: 1rem;
}

.footer {
    background: #2c3e50;
    color: white;
    text-align: center;
    padding: 2rem 5%;
}

@media (max-width: 768px) {
    .navbar {
        flex-direction: column;
        gap: 1rem;
    }
    
    .nav-menu {
        flex-direction: column;
        gap: 1rem;
        text-align: center;
    }
    
    .hero-content h1 {
        font-size: 2rem;
    }
    
    .features {
        grid-template-columns: 1fr;
    }
}`;

    const templateJS = `// Template JavaScript for ${domain}
document.addEventListener('DOMContentLoaded', function() {
    console.log('Template loaded for ${domain}');
    
    // Smooth scrolling for navigation
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // CTA button functionality
    const ctaButton = document.querySelector('.cta-button');
    if (ctaButton) {
        ctaButton.addEventListener('click', function() {
            alert('Visit the original site: ${targetUrl}');
        });
    }

    // Header background on scroll
    window.addEventListener('scroll', function() {
        const header = document.querySelector('.header');
        if (window.scrollY > 100) {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.backdropFilter = 'blur(10px)';
        } else {
            header.style.background = '#fff';
        }
    });

    // Feature cards animation
    const features = document.querySelectorAll('.feature');
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    features.forEach(feature => {
        feature.style.opacity = '0';
        feature.style.transform = 'translateY(20px)';
        feature.style.transition = 'opacity 0.6s, transform 0.6s';
        observer.observe(feature);
    });
});`;

    setSections([
      {
        name: "Header",
        selector: ".header",
        extracted: true,
        element: "header",
      },
      {
        name: "Navigation",
        selector: ".navbar",
        extracted: true,
        element: "nav",
      },
      {
        name: "Hero Section",
        selector: ".hero",
        extracted: true,
        element: "section",
      },
      {
        name: "Content Area",
        selector: ".content",
        extracted: true,
        element: "section",
      },
      {
        name: "Footer",
        selector: ".footer",
        extracted: true,
        element: "footer",
      },
    ]);

    setExtractedCode({
      html: templateHTML,
      css: templateCSS,
      js: templateJS,
    });

    setCurrentStep("✅ Website template generated successfully!");
    setError(
      "Note: Could not directly access the website due to security restrictions. Generated a template structure instead."
    );
  };

  // Helper functions
  const extractCSS = async (doc, baseUrl, proxyUrl) => {
    let css = "";

    // Internal styles
    const styleTags = doc.querySelectorAll("style");
    styleTags.forEach((style) => {
      if (style.textContent.trim()) {
        css += `/* Internal Styles */\n${style.textContent}\n\n`;
      }
    });

    // External stylesheets
    const linkTags = doc.querySelectorAll('link[rel="stylesheet"]');
    for (let link of linkTags) {
      try {
        const href = link.getAttribute("href");
        if (!href) continue;

        const cssUrl = new URL(href, baseUrl).href;
        const cssResponse = await fetch(proxyUrl + encodeURIComponent(cssUrl));
        const cssText = await cssResponse.text();

        css += `/* External CSS: ${cssUrl} */\n${cssText}\n\n`;
      } catch (err) {
        css += `/* Could not fetch: ${link.href} */\n`;
      }
    }

    if (!css.trim()) {
      css = generateBasicCSS();
    }

    return css;
  };

  const extractCSSFromDoc = (doc) => {
    let css = "";
    const styleTags = doc.querySelectorAll("style");
    styleTags.forEach((style) => {
      css += style.textContent + "\n\n";
    });

    if (!css.trim()) {
      css = generateBasicCSS();
    }

    return css;
  };

  const extractJS = (doc) => {
    let js = "";
    const scriptTags = doc.querySelectorAll("script");

    scriptTags.forEach((script) => {
      if (script.src) {
        js += `/* External Script: ${script.src} */\n// Download manually if needed\n\n`;
      } else if (script.textContent.trim()) {
        js += script.textContent + "\n\n";
      }
    });

    if (!js.trim()) {
      js = generateBasicJS();
    }

    return js;
  };

  const buildCleanHTML = (doc) => {
    const title = doc.title || "Cloned Website";
    const body = doc.body
      ? doc.body.innerHTML
      : "<p>Content could not be extracted</p>";

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
${body}
    <script src="script.js"></script>
</body>
</html>`;
  };

  const detectSections = (doc) => {
    const sections = [];
    const selectors = [
      { name: "Header", selectors: ["header", ".header", ".navbar"] },
      { name: "Navigation", selectors: ["nav", ".nav", ".menu"] },
      { name: "Hero Section", selectors: [".hero", ".banner", ".jumbotron"] },
      { name: "Main Content", selectors: ["main", ".main", ".content"] },
      { name: "Footer", selectors: ["footer", ".footer"] },
    ];

    selectors.forEach((section) => {
      for (let selector of section.selectors) {
        const element = doc.querySelector(selector);
        if (element) {
          sections.push({
            name: section.name,
            selector: selector,
            extracted: true,
            element: element.tagName.toLowerCase(),
          });
          break;
        }
      }
    });

    return sections;
  };

  const generateBasicCSS = () => {
    return `/* Basic responsive CSS */
* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    line-height: 1.6;
    color: #333;
}

img {
    max-width: 100%;
    height: auto;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
}

@media (max-width: 768px) {
    body {
        font-size: 16px;
    }
}`;
  };

  const generateBasicJS = () => {
    return `// Basic functionality
document.addEventListener('DOMContentLoaded', function() {
    console.log('Website cloned successfully!');
    
    // Add smooth scrolling to anchor links
    const links = document.querySelectorAll('a[href^="#"]');
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
});`;
  };

  const handleCloneWebsite = async () => {
    if (!url.trim()) {
      alert("Please enter a website URL");
      return;
    }

    try {
      new URL(url);
    } catch {
      alert("Please enter a valid URL (include http:// or https://)");
      return;
    }

    setIsProcessing(true);
    setExtractedCode({ html: "", css: "", js: "" });
    setSections([]);
    setError("");

    try {
      await analyzeWebsite(url);
    } catch (err) {
      console.error("Final error:", err);
      setError(`Error: ${err.message}`);
      setCurrentStep("❌ Failed to clone website");
    }

    setTimeout(() => {
      setIsProcessing(false);
    }, 1000);
  };

  const copyToClipboard = async (code, type) => {
    try {
      await navigator.clipboard.writeText(code);
      alert(`${type} code copied to clipboard!`);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = code;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      alert(`${type} code copied to clipboard!`);
    }
  };

  const downloadCode = (code, filename) => {
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const downloadAll = () => {
    if (!extractedCode.html) return;

    downloadCode(extractedCode.html, "index.html");
    setTimeout(() => downloadCode(extractedCode.css, "styles.css"), 500);
    setTimeout(() => downloadCode(extractedCode.js, "script.js"), 1000);

    alert(
      "All files will be downloaded. Please wait for each download to complete."
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Universal Website Cloner
          </h1>
          <p className="text-xl text-gray-300">
            Clone any website with advanced fallback methods
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 mb-8">
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="url"
                placeholder="Enter website URL (e.g., https://example.com)"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-gray-700 border border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400"
                onKeyPress={(e) => e.key === "Enter" && handleCloneWebsite()}
              />
            </div>
            <button
              onClick={handleCloneWebsite}
              disabled={isProcessing}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-3"
            >
              {isProcessing ? (
                <>
                  <Loader className="animate-spin h-5 w-5" />
                  Cloning...
                </>
              ) : (
                <>
                  <Code className="h-5 w-5" />
                  Clone Website
                </>
              )}
            </button>
          </div>

          {/* Status */}
          {currentStep && (
            <div
              className={`p-4 rounded-xl ${
                error
                  ? "bg-yellow-900 border border-yellow-500"
                  : "bg-blue-900 border border-blue-500"
              }`}
            >
              <div className="flex items-center gap-3">
                {error ? (
                  <AlertCircle className="h-5 w-5 text-yellow-400" />
                ) : (
                  isProcessing && (
                    <Loader className="animate-spin h-5 w-5 text-blue-400" />
                  )
                )}
                <p className={error ? "text-yellow-300" : "text-blue-300"}>
                  {currentStep}
                </p>
              </div>
              {error && <p className="text-yellow-200 mt-2 text-sm">{error}</p>}
            </div>
          )}

          {/* Recommended Sites */}
          <div className="mt-6">
            <h4 className="text-gray-300 mb-3">Quick Test URLs:</h4>
            <div className="flex flex-wrap gap-2">
              {[
                "https://example.com",
                "https://httpbin.org",
                "https://jsonplaceholder.typicode.com",
                "https://httpstat.us",
              ].map((testUrl) => (
                <button
                  key={testUrl}
                  onClick={() => setUrl(testUrl)}
                  className="px-3 py-1 bg-gray-600 hover:bg-gray-500 rounded-lg text-sm transition-colors flex items-center gap-1"
                >
                  <ExternalLink className="h-3 w-3" />
                  {testUrl.replace("https://", "")}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Extracted Sections */}
        {sections.length > 0 && (
          <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 mb-8">
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <Eye className="text-green-400" />
              Detected Sections
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sections.map((section, index) => (
                <div
                  key={index}
                  className="bg-gray-700 p-4 rounded-xl border border-gray-600"
                >
                  <h4 className="font-semibold text-green-400">
                    {section.name}
                  </h4>
                  <p className="text-sm text-gray-300 mt-1">
                    <code className="bg-gray-800 px-2 py-1 rounded">
                      {section.selector}
                    </code>
                  </p>
                  <div className="flex items-center gap-2 mt-3">
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    <span className="text-xs text-green-400">Extracted</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Code Output */}
        {extractedCode.html && (
          <div className="space-y-8">
            {/* Download All Button */}
            <div className="text-center">
              <button
                onClick={downloadAll}
                className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl font-semibold transition-all duration-200 flex items-center gap-3 mx-auto"
              >
                <Download className="h-5 w-5" />
                Download All Files
              </button>
            </div>

            {/* HTML Code */}
            <div className="bg-gray-800 rounded-2xl shadow-2xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-orange-400">
                  HTML Structure
                </h3>
                <div className="flex gap-3">
                  <button
                    onClick={() => copyToClipboard(extractedCode.html, "HTML")}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Copy className="h-4 w-4" />
                    Copy
                  </button>
                  <button
                    onClick={() =>
                      downloadCode(extractedCode.html, "index.html")
                    }
                    className="px-4 py-2 bg-orange-600 hover:bg-orange-500 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </button>
                </div>
              </div>
              <div className="bg-gray-900 rounded-xl p-4 overflow-auto max-h-96">
                <pre className="text-sm text-gray-300">
                  <code>{extractedCode.html}</code>
                </pre>
              </div>
            </div>

            {/* CSS Code */}
            <div className="bg-gray-800 rounded-2xl shadow-2xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-blue-400">CSS Styles</h3>
                <div className="flex gap-3">
                  <button
                    onClick={() => copyToClipboard(extractedCode.css, "CSS")}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Copy className="h-4 w-4" />
                    Copy
                  </button>
                  <button
                    onClick={() =>
                      downloadCode(extractedCode.css, "styles.css")
                    }
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </button>
                </div>
              </div>
              <div className="bg-gray-900 rounded-xl p-4 overflow-auto max-h-96">
                <pre className="text-sm text-gray-300">
                  <code>{extractedCode.css}</code>
                </pre>
              </div>
            </div>

            {/* JavaScript Code */}
            <div className="bg-gray-800 rounded-2xl shadow-2xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-yellow-400">
                  JavaScript
                </h3>
                <div className="flex gap-3">
                  <button
                    onClick={() =>
                      copyToClipboard(extractedCode.js, "JavaScript")
                    }
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Copy className="h-4 w-4" />
                    Copy
                  </button>
                  <button
                    onClick={() => downloadCode(extractedCode.js, "script.js")}
                    className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </button>
                </div>
              </div>
              <div className="bg-gray-900 rounded-xl p-4 overflow-auto max-h-96">
                <pre className="text-sm text-gray-300">
                  <code>{extractedCode.js}</code>
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WebsiteCloner;
