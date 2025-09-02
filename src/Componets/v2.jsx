import React, { useState } from "react";
import {
  Copy,
  Download,
  Globe,
  Code,
  Eye,
  Loader,
  AlertCircle,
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

  // Real website analysis with CORS proxy
  const analyzeWebsite = async (targetUrl) => {
    try {
      setError("");
      setCurrentStep("🌐 Loading website...");

      // Use a CORS proxy service to fetch the website
      const proxyUrl = "https://api.allorigins.win/get?url=";
      const fullUrl = proxyUrl + encodeURIComponent(targetUrl);

      const response = await fetch(fullUrl);
      const data = await response.json();

      if (!data.contents) {
        throw new Error("Failed to fetch website content");
      }

      setCurrentStep("🔍 Parsing HTML structure...");

      // Create a virtual DOM to parse the HTML
      const parser = new DOMParser();
      const doc = parser.parseFromString(data.contents, "text/html");

      setCurrentStep("🎨 Extracting CSS styles...");

      // Extract all CSS from style tags and link tags
      const styleTags = doc.querySelectorAll("style");
      const linkTags = doc.querySelectorAll('link[rel="stylesheet"]');

      let extractedCSS = "";

      // Get inline styles
      styleTags.forEach((style) => {
        extractedCSS += style.textContent + "\n\n";
      });

      // Fetch external CSS files
      for (let link of linkTags) {
        try {
          const cssUrl = new URL(link.href, targetUrl).href;
          setCurrentStep(`📄 Fetching CSS: ${cssUrl.split("/").pop()}`);

          const cssResponse = await fetch(
            proxyUrl + encodeURIComponent(cssUrl)
          );
          const cssData = await cssResponse.json();
          if (cssData.contents) {
            extractedCSS += `/* Extracted from: ${cssUrl} */\n`;
            extractedCSS += cssData.contents + "\n\n";
          }
        } catch (err) {
          console.log("Could not fetch CSS:", link.href);
        }
      }

      setCurrentStep("🔧 Extracting JavaScript...");

      // Extract JavaScript
      const scriptTags = doc.querySelectorAll("script");
      let extractedJS = "";

      scriptTags.forEach((script) => {
        if (script.src) {
          extractedJS += `/* External Script: ${script.src} */\n`;
          extractedJS += `// Note: External scripts need to be downloaded separately\n\n`;
        } else if (script.textContent.trim()) {
          extractedJS += script.textContent + "\n\n";
        }
      });

      setCurrentStep("🏗️ Cleaning HTML structure...");

      // Clean and extract HTML
      const body = doc.body;
      const head = doc.head;

      // Remove script tags from body for clean HTML
      const cleanBody = body.cloneNode(true);
      const scripts = cleanBody.querySelectorAll("script");
      scripts.forEach((script) => script.remove());

      // Get meta tags and title
      const title = doc.title || "Cloned Website";
      const metaTags = head.querySelectorAll("meta");
      let metaHTML = "";

      metaTags.forEach((meta) => {
        metaHTML += meta.outerHTML + "\n    ";
      });

      setCurrentStep("📋 Analyzing page sections...");

      // Identify page sections
      const detectedSections = [];
      const commonSelectors = [
        {
          name: "Header",
          selectors: ["header", ".header", ".navbar", ".nav", ".top-bar"],
        },
        {
          name: "Navigation",
          selectors: ["nav", ".nav", ".menu", ".navigation"],
        },
        {
          name: "Hero/Banner",
          selectors: [".hero", ".banner", ".jumbotron", ".intro"],
        },
        {
          name: "Main Content",
          selectors: ["main", ".main", ".content", ".container"],
        },
        { name: "Sidebar", selectors: [".sidebar", ".aside", "aside"] },
        { name: "Footer", selectors: ["footer", ".footer", ".bottom"] },
      ];

      commonSelectors.forEach((section) => {
        for (let selector of section.selectors) {
          const element = doc.querySelector(selector);
          if (element) {
            detectedSections.push({
              name: section.name,
              selector: selector,
              extracted: true,
              element: element.tagName.toLowerCase(),
            });
            break;
          }
        }
      });

      setSections(detectedSections);

      setCurrentStep("✨ Generating optimized code...");

      // Build final HTML
      const finalHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    ${metaHTML}
    <title>${title}</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
${cleanBody.innerHTML}
    <script src="script.js"></script>
</body>
</html>`;

      // Add some basic responsive CSS if none exists
      if (
        !extractedCSS.includes("viewport") &&
        !extractedCSS.includes("@media")
      ) {
        extractedCSS += `
/* Added responsive enhancements */
* {
    box-sizing: border-box;
}

body {
    margin: 0;
    padding: 0;
}

img {
    max-width: 100%;
    height: auto;
}

@media (max-width: 768px) {
    body {
        font-size: 14px;
    }
    
    .container {
        padding: 0 15px;
    }
}`;
      }

      // Add basic JavaScript if none exists
      if (!extractedJS.trim()) {
        extractedJS = `// Basic functionality for cloned website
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
      }

      setExtractedCode({
        html: finalHTML,
        css: extractedCSS,
        js: extractedJS,
      });

      setCurrentStep("✅ Website successfully cloned!");
    } catch (err) {
      console.error("Error analyzing website:", err);
      setError(
        `Error: ${err.message}. Try a different URL or check if the website allows cross-origin requests.`
      );
      setCurrentStep("❌ Failed to clone website");
    }
  };

  const handleCloneWebsite = async () => {
    if (!url.trim()) {
      alert("Please enter a website URL");
      return;
    }

    // Validate URL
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

    await analyzeWebsite(url);

    setTimeout(() => {
      setIsProcessing(false);
    }, 1000);
  };

  const copyToClipboard = async (code, type) => {
    try {
      await navigator.clipboard.writeText(code);
      alert(`${type} code copied to clipboard!`);
    } catch {
      // Fallback for older browsers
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

    // Create zip-like structure by downloading all files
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
            Website Cloner Pro
          </h1>
          <p className="text-xl text-gray-300">
            Real-time code extraction from any website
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
                  ? "bg-red-900 border border-red-500"
                  : "bg-blue-900 border border-blue-500"
              }`}
            >
              <div className="flex items-center gap-3">
                {error ? (
                  <AlertCircle className="h-5 w-5 text-red-400" />
                ) : (
                  isProcessing && (
                    <Loader className="animate-spin h-5 w-5 text-blue-400" />
                  )
                )}
                <p className={error ? "text-red-300" : "text-blue-300"}>
                  {error || currentStep}
                </p>
              </div>
            </div>
          )}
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
                  JavaScript Code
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

            {/* Success Message */}
            <div className="bg-gradient-to-r from-green-800 to-emerald-800 rounded-2xl p-6 border border-green-500">
              <h3 className="text-xl font-bold text-green-300 mb-3">
                ✅ Website Successfully Cloned!
              </h3>
              <div className="text-green-200 space-y-2">
                <p>
                  Your website has been extracted with the following features:
                </p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Complete HTML structure with all elements</li>
                  <li>
                    Extracted CSS styles from internal and external sources
                  </li>
                  <li>JavaScript functionality and interactions</li>
                  <li>Responsive design enhancements</li>
                  <li>Clean, production-ready code</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Instructions */}
        {!extractedCode.html && !isProcessing && (
          <div className="bg-gray-800 rounded-2xl shadow-2xl p-8">
            <h3 className="text-2xl font-bold mb-4 text-center">How to Use</h3>
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div className="space-y-3">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-xl font-bold">1</span>
                </div>
                <h4 className="font-semibold">Enter URL</h4>
                <p className="text-gray-400">
                  Paste any website URL you want to clone
                </p>
              </div>
              <div className="space-y-3">
                <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-xl font-bold">2</span>
                </div>
                <h4 className="font-semibold">Extract Code</h4>
                <p className="text-gray-400">
                  Our tool will analyze and extract the code
                </p>
              </div>
              <div className="space-y-3">
                <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-xl font-bold">3</span>
                </div>
                <h4 className="font-semibold">Download & Use</h4>
                <p className="text-gray-400">
                  Copy or download the generated code
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WebsiteCloner;
