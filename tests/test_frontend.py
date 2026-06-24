import os

def test_frontend_structure():
    frontend_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
    
    # Check that crucial folders exist
    assert os.path.exists(frontend_dir), "Frontend folder does not exist"
    assert os.path.exists(os.path.join(frontend_dir, "src")), "frontend/src folder does not exist"
    assert os.path.exists(os.path.join(frontend_dir, "src", "pages")), "frontend/src/pages does not exist"
    assert os.path.exists(os.path.join(frontend_dir, "src", "components")), "frontend/src/components does not exist"

    # Check key files
    assert os.path.exists(os.path.join(frontend_dir, "index.html")), "index.html is missing"
    assert os.path.exists(os.path.join(frontend_dir, "tailwind.config.js")), "tailwind.config.js is missing"
    assert os.path.exists(os.path.join(frontend_dir, "vite.config.js")), "vite.config.js is missing"

def test_index_html_mount_point():
    frontend_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
    index_path = os.path.join(frontend_dir, "index.html")
    
    with open(index_path, "r", encoding="utf-8") as f:
        html_content = f.read()
        
    # Check that root mount point exists
    assert '<div id="root"></div>' in html_content, "index.html is missing <div id='root'></div> mount point"
    
    # Check that it loads the correct module
    assert 'src="/src/main.jsx"' in html_content or "src='/src/main.jsx'" in html_content, "index.html is not loading main.jsx module"

def test_pages_exist():
    pages_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend", "src", "pages")
    required_pages = [
        "Home.jsx",
        "Dashboard.jsx",
        "Upload.jsx",
        "Analytics.jsx",
        "Forecast.jsx",
        "AIInsights.jsx",
        "Settings.jsx"
      ]
    for page in required_pages:
        assert os.path.exists(os.path.join(pages_dir, page)), f"Required page {page} is missing"
