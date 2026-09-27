// Usage: node scripts/prepare-media.cjs <directory with unknown.png, arrival.png, places.png, food.png, views.png>
(async () => {
  const { default: sharp } = await import('sharp');
  const fs = await import('node:fs/promises');
  const path = await import('node:path');
  const sourceDirectory = process.argv[2];
  if (!sourceDirectory) throw new Error('Specify the directory containing the five source PNG images.');
  const outputDirectory = path.resolve(__dirname, '../public/media');
  await fs.mkdir(outputDirectory, { recursive: true });
  for (const name of ['unknown', 'arrival', 'places', 'food', 'views']) {
    await sharp(path.resolve(sourceDirectory, `${name}.png`))
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(path.join(outputDirectory, `${name}.webp`));
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
