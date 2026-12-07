# python3 render.py pagina.html duracion carpeta   (Playwright Python, 540x960 @2x, 30 fps)
import sys,os,asyncio
from playwright.async_api import async_playwright
pag,dur,out=sys.argv[1],float(sys.argv[2]),sys.argv[3];os.makedirs(out,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':540,'height':960},device_scale_factor=2)
        await pg.goto('file://'+os.path.abspath(pag));await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(400)
        for i in range(int(dur*30)):
            await pg.evaluate(f'pinta({i/30})');await pg.screenshot(path=f'{out}/{i:04d}.jpg',type='jpeg',quality=90)
        await b.close()
asyncio.run(main())
