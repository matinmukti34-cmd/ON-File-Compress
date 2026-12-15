import { expect, test } from "@playwright/test";

async function createSampleImageBuffer(
  page: import("@playwright/test").Page,
  mime: "image/jpeg" | "image/png",
  width = 320,
  height = 200,
  transparent = false
): Promise<Buffer> {
  const dataUrl = await page.evaluate(
    ({ mimeType, w, h, alpha }) => {
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d")!;
      if (!alpha) {
        ctx.fillStyle = "#1f2937";
        ctx.fillRect(0, 0, w, h);
      }
      ctx.fillStyle = "#f97316";
      ctx.fillRect(40, 30, w - 80, h - 60);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(80, 60, 60, 60);
      return canvas.toDataURL(mimeType, 0.95);
    },
    { mimeType: mime, w: width, h: height, alpha: transparent }
  );
  const base64 = dataUrl.split(",")[1] || "";
  return Buffer.from(base64, "base64");
}

test.describe("ON File Compress end-to-end verification", () => {
  test("responsive viewports have zero horizontal overflow and zero console errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    const viewports = [
      { width: 375, height: 812 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1440, height: 900 },
      { width: 844, height: 390 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto("/", { waitUntil: "networkidle" });
      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        "Your images, ready for anything."
      );
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow, `Overflow detected at ${vp.width}x${vp.height}`).toBe(false);
    }

    expect(errors).toEqual([]);
  });

  test("theme toggle switches Dark / Light / System and persists across reload", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/", { waitUntil: "networkidle" });

    await page.getByRole("button", { name: "Light theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    await page.getByRole("button", { name: "Dark theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("compresses a JPEG, handles mixed batch with invalid file, and enables comparison", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/compress", { waitUntil: "networkidle" });

    const jpgBuffer = await createSampleImageBuffer(page, "image/jpeg", 400, 300);
    const badBuffer = Buffer.from("not a real image");

    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles([
      { name: "sample.jpg", mimeType: "image/jpeg", buffer: jpgBuffer },
      { name: "corrupt.jpg", mimeType: "image/jpeg", buffer: badBuffer },
    ]);

    await expect(page.getByText("sample.jpg")).toBeVisible();
    await expect(page.getByText("Unsupported or corrupted image file")).toBeVisible();

    await page.getByRole("button", { name: /Compress 1 image/i }).click();
    await expect(page.getByRole("button", { name: /Download result/i })).toBeVisible();

    // Verify accessible comparison presets and keyboard range slider
    const slider = page.getByLabel("Original vs Result comparison position");
    await expect(slider).toBeVisible();
    await page.getByRole("button", { name: "Original", exact: true }).click();
    await expect(slider).toHaveValue("100");
    await page.getByRole("button", { name: "Result", exact: true }).click();
    await expect(slider).toHaveValue("0");
  });

  test("converts transparent PNG to JPEG with flattening warning and color picker", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/convert", { waitUntil: "networkidle" });

    const pngBuffer = await createSampleImageBuffer(page, "image/png", 240, 180, true);
    await page.locator('input[type="file"]').first().setInputFiles({
      name: "alpha-logo.png",
      mimeType: "image/png",
      buffer: pngBuffer,
    });

    await expect(page.getByText("alpha-logo.png")).toBeVisible();
    await page.getByLabel("Target format").selectOption("image/jpeg");

    await expect(page.getByText("Transparent pixels will be flattened")).toBeVisible();
    await expect(page.getByLabel("JPEG flattening background color")).toBeVisible();

    await page.getByRole("button", { name: /Convert 1 file to JPEG/i }).click();
    await expect(page.getByRole("button", { name: /Download JPEG/i })).toBeVisible();
  });

  test("resizes image with locked aspect ratio to exact dimensions", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/resize", { waitUntil: "networkidle" });

    const pngBuffer = await createSampleImageBuffer(page, "image/png", 400, 200, false);
    await page.locator('input[type="file"]').first().setInputFiles({
      name: "banner.png",
      mimeType: "image/png",
      buffer: pngBuffer,
    });

    await expect(page.getByLabel("Width (px)")).toHaveValue("400");
    await page.getByLabel("Width (px)").fill("200");
    await expect(page.getByLabel("Height (px)")).toHaveValue("100");

    await page.getByRole("button", { name: /Resize 1 image/i }).click();
    await expect(page.getByText("200 x 100px", { exact: true })).toBeVisible();
  });

  test("enhance manual controls work and background removal reports unconfigured honestly", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/enhance", { waitUntil: "networkidle" });

    const jpgBuffer = await createSampleImageBuffer(page, "image/jpeg", 200, 150, false);
    await page.locator('input[type="file"]').first().setInputFiles({
      name: "photo.jpg",
      mimeType: "image/jpeg",
      buffer: jpgBuffer,
    });

    await expect(page.getByText("External AI provider not configured")).toBeVisible();
    await page.getByRole("button", { name: /Apply local adjustments/i }).click();
    await expect(page.getByRole("button", { name: /Download adjusted/i })).toBeVisible();

    await page.goto("/remove-background", { waitUntil: "networkidle" });
    await expect(page.getByText("External segmentation provider not configured")).toBeVisible();
  });

  test("mobile menu opens, closes with Escape, and auth form validates inline", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/", { waitUntil: "networkidle" });

    await page.getByRole("button", { name: "Open navigation menu" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).not.toBeVisible();

    await page.goto("/login", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("Enter a valid email address.")).toBeVisible();
    await expect(page.getByText("Password must be at least 8 characters.")).toBeVisible();
  });
});
