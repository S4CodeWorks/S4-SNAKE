from playwright.sync_api import sync_playwright

def test_modals():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.goto('http://localhost:3000')

        # Test clicking outside to close
        print("Testing click outside to close...")
        page.click('#settings-btn')
        page.wait_for_selector('#settings-modal.active')

        # Click outside the modal content
        page.mouse.click(10, 10)
        page.wait_for_selector('#settings-modal', state='hidden')
        print("Click outside worked!")

        # Test escape key to close
        print("Testing escape key to close...")
        page.click('#achievements-btn')
        page.wait_for_selector('#achievements-modal.active')

        page.keyboard.press('Escape')
        page.wait_for_selector('#achievements-modal', state='hidden')
        print("Escape key worked!")

        # Verify game over modal doesn't close on escape
        print("Testing game over modal behavior...")
        page.evaluate("document.getElementById('game-over-modal').style.display = 'flex'; document.getElementById('game-over-modal').classList.add('active');")
        page.wait_for_selector('#game-over-modal.active')

        page.keyboard.press('Escape')

        # Give it a moment to potentially fail, then check it's still active
        page.wait_for_timeout(500)

        is_active = page.evaluate("document.getElementById('game-over-modal').classList.contains('active')")

        if is_active:
            print("Game over modal correctly stayed open after Escape key!")
        else:
            print("ERROR: Game over modal closed on Escape key!")

        # Verify it doesn't close on outside click
        page.mouse.click(10, 10)
        page.wait_for_timeout(500)

        is_active = page.evaluate("document.getElementById('game-over-modal').classList.contains('active')")
        if is_active:
            print("Game over modal correctly stayed open after outside click!")
        else:
            print("ERROR: Game over modal closed on outside click!")

        browser.close()

if __name__ == '__main__':
    test_modals()
