import tempfile
import unittest
from pathlib import Path
from preview_finalize import ATTR, CSS, rewrite, finalize

class PreviewTest(unittest.TestCase):
    def test_html(self):
        for source, expected in [
            ('href="/"', 'href="/dev/"'),
            ('src="/css/a.css"', 'src="/dev/css/a.css"'),
            ('href="/dev/archives/"', 'href="/dev/archives/"'),
            ('href="//example.org/a"', 'href="//example.org/a"'),
            ('href="https://example.org/"', 'href="https://example.org/"'),
            ('href="#a"', 'href="#a"'),
            ('src="relative.png"', 'src="relative.png"'),
        ]:
            with self.subTest(source=source):
                self.assertEqual(rewrite(source, ATTR), expected)

    def test_css(self):
        self.assertEqual(rewrite('url(/fonts/a.woff)', CSS), 'url(/dev/fonts/a.woff)')
        self.assertEqual(rewrite('url("/dev/fonts/a.woff")', CSS), 'url("/dev/fonts/a.woff")')
        self.assertEqual(rewrite('url(//example.org/a)', CSS), 'url(//example.org/a)')

    def test_finalize(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            index = root / "index.html"
            index.write_text('<head></head><body>DEV PREVIEW<a href="/">Home</a></body>', encoding="utf-8")
            finalize(root)
            first = index.read_text(encoding="utf-8")
            self.assertIn("noindex", first)
            self.assertIn('href="/dev/"', first)
            finalize(root)
            self.assertEqual(index.read_text(encoding="utf-8"), first)

if __name__ == "__main__":
    unittest.main()
