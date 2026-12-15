function createResultLeafAnimation(canvas) {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const image = new Image();
    const atlas = document.createElement("canvas");
    // Utsnittene til bladene følger originalens SVG-viewBox.
    const artworkWidth = 1518.2;
    const artworkHeight = 908.6;
    const loopDuration = 116000 * 6;
    const swayIntroDuration = 650;
    let imageReady = false;
    let frame;
    let sizeChanged = true;

    const leaves = resultLeafBounds.map(([x, y, width, height]) => {
        const size = Math.max(width, height);
        return {
            x, y, width, height,
            laps: size < 36 ? 5 : size < 52 ? 6 : 7,
            sway: 3 + Math.random() * 5,
            tilt: (4 + Math.random() * 4) * Math.PI / 180,
            swings: Math.round(loopDuration / (7000 + Math.random() * 6000)),
            phase: Math.random() * 2 * Math.PI,
        };
    });

    function prepareAtlas(pixelRatio) {
        if (!imageReady) return false;

        const tileHeight = Number.parseFloat(getComputedStyle(canvas).backgroundSize.split(" ")[1]);
        const height = Math.round(tileHeight * pixelRatio);
        const width = Math.round(height * artworkWidth / artworkHeight);
        if (!width || !height) return false;
        if (atlas.width === width && atlas.height === height) return true;

        const context = atlas.getContext("2d");
        if (!context) return false;
        atlas.width = width;
        atlas.height = height;
        context.drawImage(image, 0, 0, width, height);
        return true;
    }

    function update() {
        cancelAnimationFrame(frame);
        canvas.classList.remove("is-animated");
        if (canvas.width) canvas.width = 0;
        if (reducedMotion.matches) return;

        if (!image.src) image.src = "./assets/Blader-BG-Element.svg";
        // Klargjør bladbildet mens spørsmålene vises.
        const atlasReady = prepareAtlas(Math.min(devicePixelRatio, 2));
        if (canvas.hidden || !atlasReady) return;

        const context = canvas.getContext("2d");
        if (!context) return;

        let startedAt;
        let lastFrameAt;
        let pixelRatio;
        let sprites;
        const visibleLeaves = [];
        sizeChanged = true;

        function draw(now) {
            const nextPixelRatio = Math.min(devicePixelRatio, 2);
            if (sizeChanged || pixelRatio !== nextPixelRatio) {
                const width = Math.round(canvas.clientWidth * nextPixelRatio);
                const height = Math.round(canvas.clientHeight * nextPixelRatio);
                const previousTileHeight = atlas.height;
                if (!width || !height || !prepareAtlas(nextPixelRatio)) {
                    frame = requestAnimationFrame(draw);
                    return;
                }

                if (!sprites || canvas.width !== width || pixelRatio !== nextPixelRatio || atlas.height !== previousTileHeight) {
                    sprites = createSprites(width, nextPixelRatio);
                }
                if (canvas.width !== width) canvas.width = width;
                if (canvas.height !== height) canvas.height = height;
                pixelRatio = nextPixelRatio;
                sizeChanged = false;
            }

            const firstFrame = startedAt === undefined;
            startedAt ??= now;
            const elapsed = now - startedAt;
            const seconds = Math.min((now - (lastFrameAt ?? now)) / 1000, 0.04);
            lastFrameAt = now;
            // Første bilde beholder plasseringen i den statiske bladbakgrunnen.
            const swayStrength = Math.min(elapsed / swayIntroDuration, 1);
            placeLeaves(visibleLeaves, sprites, elapsed / 1000, seconds, pixelRatio, swayStrength, atlas.height, canvas.height);
            if (!firstFrame) separateLeaves(visibleLeaves, swayStrength, pixelRatio);

            context.clearRect(0, 0, canvas.width, canvas.height);
            for (const leaf of visibleLeaves) {
                drawLeaf(context, atlas, leaf);
            }
            context.resetTransform();
            if (firstFrame) canvas.classList.add("is-animated");
            frame = requestAnimationFrame(draw);
        }

        frame = requestAnimationFrame(draw);
    }

    function createSprites(canvasWidth, pixelRatio) {
        const scaleX = atlas.width / artworkWidth;
        const scaleY = atlas.height / artworkHeight;
        const inset = (atlas.width - canvasWidth) / 2;
        const firstTile = Math.floor(inset / atlas.width);
        const lastTile = Math.ceil((inset + canvasWidth) / atlas.width);
        const tileOffsets = Array.from({ length: lastTile - firstTile },
            (_, index) => (firstTile + index) * atlas.width - inset);
        return leaves.flatMap(leaf => {
            const sourceX = Math.max(0, Math.floor((leaf.x - 2) * scaleX));
            const sourceY = Math.max(0, Math.floor((leaf.y - 2) * scaleY));
            const sourceRight = Math.min(atlas.width, Math.ceil((leaf.x + leaf.width + 2) * scaleX));
            const sourceBottom = Math.min(atlas.height, Math.ceil((leaf.y + leaf.height + 2) * scaleY));
            const width = sourceRight - sourceX;
            const height = sourceBottom - sourceY;
            return tileOffsets.map(tileOffset => ({
                ...leaf,
                sourceX,
                sourceY,
                left: sourceX + tileOffset,
                width,
                height,
                radius: Math.hypot(width, height) / 2,
                fallSpeed: leaf.laps * atlas.height / (loopDuration / 1000),
                swayFrequency: leaf.swings * 2 * Math.PI / (loopDuration / 1000),
                copies: new Map(),
            }));
        }).filter(leaf => {
            const reach = leaf.radius + (leaf.sway + 24) * pixelRatio;
            return leaf.left < canvasWidth + reach && leaf.left + leaf.width > -reach;
        });
    }

    const observer = new ResizeObserver(() => {
        sizeChanged = true;
    });
    observer.observe(canvas);
    reducedMotion.addEventListener("change", update);
    image.addEventListener("load", () => {
        requestAnimationFrame(() => {
            imageReady = true;
            update();
        });
    });
    return update;
}

function placeLeaves(visibleLeaves, sprites, elapsed, seconds, pixelRatio, swayStrength, tileHeight, visibleHeight) {
    visibleLeaves.length = 0;
    const damping = Math.exp(-5 * seconds);

    for (const sprite of sprites) {
        const phase = elapsed * sprite.swayFrequency + sprite.phase;
        const baseX = sprite.left + sprite.width / 2 + Math.sin(phase) * sprite.sway * pixelRatio * swayStrength;
        const baseY = sprite.sourceY + sprite.height / 2 + elapsed * sprite.fallSpeed;
        const angle = Math.sin(phase - Math.PI / 3) * sprite.tilt * swayStrength;
        const reach = sprite.radius + 24 * pixelRatio;
        const firstCopy = Math.floor((baseY + reach) / tileHeight);
        const lastCopy = Math.ceil((baseY - visibleHeight - reach) / tileHeight);

        for (const index of sprite.copies.keys()) {
            if (index > firstCopy || index < lastCopy) sprite.copies.delete(index);
        }

        for (let index = firstCopy; index >= lastCopy; index -= 1) {
            let leaf = sprite.copies.get(index);
            if (!leaf) {
                leaf = { sprite, offsetX: 0, offsetY: 0, speedX: 0, speedY: 0 };
                sprite.copies.set(index, leaf);
            }

            // Demp støtet og la bladet finne tilbake til fallbanen.
            leaf.speedX = (leaf.speedX - leaf.offsetX * 8 * seconds) * damping;
            leaf.speedY = (leaf.speedY - leaf.offsetY * 8 * seconds) * damping;
            leaf.offsetX += leaf.speedX * seconds;
            leaf.offsetY += leaf.speedY * seconds;
            leaf.x = baseX + leaf.offsetX;
            leaf.y = baseY - index * tileHeight + leaf.offsetY;
            leaf.angle = angle;
            visibleLeaves.push(leaf);
        }
    }
}

function separateLeaves(leaves, strength, pixelRatio) {
    const maxRadius = leaves.reduce((max, leaf) => Math.max(max, leaf.sprite.radius), 0);
    for (let pass = 0; pass < 3; pass += 1) {
        leaves.sort((a, b) => a.x - b.x);
        for (let index = 0; index < leaves.length; index += 1) {
            const a = leaves[index];
            for (let next = index + 1; next < leaves.length; next += 1) {
                const b = leaves[next];
                const x = b.x - a.x;
                if (x > a.sprite.radius + maxRadius) break;

                const y = b.y - a.y;
                const minimumDistance = a.sprite.radius + b.sprite.radius;
                const minimumDistanceSquared = minimumDistance * minimumDistance;
                const distanceSquared = x * x + y * y;
                if (distanceSquared >= minimumDistanceSquared) continue;

                // Blader som kommer inn øverst, skyves bare sidelengs i innflygingen.
                const nearTop = Math.min(a.y - a.sprite.radius, b.y - b.sprite.radius) < 12 * pixelRatio;
                const distance = nearTop ? Math.abs(x) : Math.sqrt(distanceSquared);
                const targetDistance = nearTop ? Math.sqrt(minimumDistanceSquared - y * y) : minimumDistance;
                const normalX = distance ? x / distance : 1;
                const normalY = nearTop || !distance ? 0 : y / distance;
                const correction = Math.min((targetDistance - distance) / 2, (nearTop ? 2 : 4) * pixelRatio) * strength;
                const moveX = normalX * correction;
                const moveY = normalY * correction;
                a.x -= moveX;
                a.y -= moveY;
                a.offsetX -= moveX;
                a.offsetY -= moveY;
                b.x += moveX;
                b.y += moveY;
                b.offsetX += moveX;
                b.offsetY += moveY;

                if (pass !== 0) continue;
                const speedTowards = (a.speedX - b.speedX) * normalX
                    + (a.speedY + a.sprite.fallSpeed - b.speedY - b.sprite.fallSpeed) * normalY;
                const bounce = Math.min(Math.max(0, speedTowards) * 0.6, 18 * pixelRatio) * strength;
                a.speedX -= normalX * bounce;
                a.speedY -= normalY * bounce;
                b.speedX += normalX * bounce;
                b.speedY += normalY * bounce;
            }
        }
    }
}

function drawLeaf(context, atlas, leaf) {
    const { sourceX, sourceY, width, height } = leaf.sprite;
    const cos = Math.cos(leaf.angle);
    const sin = Math.sin(leaf.angle);
    context.setTransform(cos, sin, -sin, cos, leaf.x, leaf.y);
    context.drawImage(atlas, sourceX, sourceY, width, height, -width / 2, -height / 2, width, height);
}

// Rammene til de enkelte bladene i originalens SVG-koordinater, uten strek.
const resultLeafBounds = [
    [458.45, 231.9, 39.55, 50.48],
    [701.45, 86.6, 39.45, 50.48],
    [585.6, 409, 51.5, 29.44],
    [475.3, 105.5, 51.5, 29.44],
    [385.7, 38.64, 52.4, 35.86],
    [532.97, 309.4, 34.43, 48.4],
    [483.97, 403.3, 34.43, 48.4],
    [686.9, 260.2, 48.21, 47.5],
    [563.48, 64.2, 34.95, 64],
    [542.48, 215.53, 50.32, 35.97],
    [679.59, 363.5, 24.87, 37.9],
    [713.29, 187.8, 24.87, 37.9],
    [631.88, 285.29, 21.82, 21.01],
    [611.78, 146.39, 21.82, 21.01],
    [654.2, 20.98, 22.87, 19.62],
    [465, 323.32, 25.3, 16.87],
    [405.44, 397.2, 17.04, 26.4],
    [417.34, 190.6, 16.94, 26.4],
    [519.14, 5.8, 17.04, 26.4],
    [72.85, 226.6, 39.55, 50.38],
    [315.75, 81.3, 39.55, 50.38],
    [199.9, 403.7, 51.5, 29.34],
    [89.6, 100.2, 51.5, 29.34],
    [0.1, 33.34, 52.4, 35.76],
    [147.37, 304, 34.43, 48.5],
    [98.27, 397.9, 34.43, 48.5],
    [301.2, 254.8, 48.21, 47.5],
    [177.88, 58.8, 34.95, 64],
    [156.78, 210.13, 50.42, 35.97],
    [293.99, 358.1, 24.87, 37.9],
    [327.69, 182.5, 24.87, 37.8],
    [246.18, 279.89, 21.82, 21.01],
    [226.18, 141.09, 21.82, 21.01],
    [268.5, 15.68, 22.87, 19.62],
    [79.3, 318.02, 25.3, 16.77],
    [19.84, 391.8, 16.94, 26.5],
    [31.64, 185.2, 17.04, 26.5],
    [133.54, 0.4, 16.94, 26.5],
    [1198.75, 236.1, 39.55, 50.48],
    [1441.75, 90.8, 39.45, 50.48],
    [1325.9, 413.2, 51.5, 29.44],
    [1215.6, 109.7, 51.5, 29.44],
    [1126, 42.84, 52.4, 35.86],
    [1273.27, 313.6, 34.43, 48.4],
    [1224.27, 407.5, 34.43, 48.4],
    [1427.1, 264.4, 48.31, 47.5],
    [1303.78, 68.4, 34.95, 64],
    [1282.78, 219.73, 50.32, 35.97],
    [1419.89, 367.7, 24.87, 37.9],
    [1453.59, 192, 24.87, 37.9],
    [1372.08, 289.49, 21.92, 21.01],
    [1352.08, 150.59, 21.82, 21.01],
    [1394.5, 25.18, 22.87, 19.62],
    [1205.3, 327.52, 25.3, 16.87],
    [1145.74, 401.4, 17.04, 26.4],
    [1157.64, 194.8, 16.94, 26.4],
    [1259.44, 10, 16.94, 26.4],
    [813.15, 230.8, 39.55, 50.38],
    [1056.05, 85.5, 39.55, 50.38],
    [940.2, 407.9, 51.5, 29.34],
    [829.9, 104.4, 51.5, 29.34],
    [740.4, 37.54, 52.4, 35.76],
    [887.67, 308.2, 34.43, 48.5],
    [838.57, 402.1, 34.43, 48.4],
    [1041.5, 259, 48.21, 47.5],
    [918.18, 63, 34.95, 64],
    [897.08, 214.33, 50.32, 35.97],
    [1034.29, 362.3, 24.87, 37.9],
    [1067.99, 186.7, 24.87, 37.8],
    [986.48, 284.09, 21.82, 21.01],
    [966.38, 145.29, 21.92, 21.01],
    [1008.8, 19.88, 22.87, 19.62],
    [819.6, 322.12, 25.3, 16.87],
    [760.14, 396, 16.94, 26.5],
    [771.94, 189.4, 17.04, 26.5],
    [873.84, 4.6, 16.94, 26.5],
    [495.45, 684.6, 39.55, 50.48],
    [738.35, 539.3, 39.55, 50.48],
    [622.6, 861.7, 51.5, 29.44],
    [512.3, 558.2, 51.4, 29.44],
    [422.7, 491.34, 52.4, 35.76],
    [569.97, 762.1, 34.43, 48.4],
    [520.97, 856, 34.33, 48.4],
    [723.8, 712.9, 48.31, 47.5],
    [600.48, 516.9, 34.95, 64],
    [579.48, 668.13, 50.32, 35.97],
    [716.59, 816.2, 24.87, 37.9],
    [750.29, 640.5, 24.87, 37.9],
    [668.78, 737.99, 21.92, 21.01],
    [648.78, 599.09, 21.82, 21.01],
    [691.2, 473.68, 22.87, 19.62],
    [502, 776.02, 25.3, 16.87],
    [442.44, 849.9, 16.94, 26.4],
    [454.34, 643.3, 16.94, 26.4],
    [556.14, 458.5, 16.94, 26.4],
    [109.85, 679.3, 39.55, 50.38],
    [352.75, 534, 39.55, 50.38],
    [236.9, 856.4, 51.5, 29.34],
    [126.6, 552.9, 51.5, 29.34],
    [37.1, 486.04, 52.4, 35.76],
    [184.37, 756.7, 34.43, 48.5],
    [135.27, 850.6, 34.43, 48.4],
    [338.2, 707.5, 48.21, 47.5],
    [214.88, 511.5, 34.95, 64],
    [193.78, 662.83, 50.32, 35.97],
    [330.99, 810.8, 24.77, 37.9],
    [364.69, 635.1, 24.77, 37.9],
    [283.18, 732.59, 21.82, 21.01],
    [263.08, 593.69, 21.92, 21.11],
    [305.5, 468.38, 22.87, 19.52],
    [116.3, 770.62, 25.3, 16.87],
    [56.84, 844.5, 16.94, 26.4],
    [68.64, 637.9, 17.04, 26.4],
    [170.54, 453.1, 16.94, 26.4],
    [1235.75, 688.8, 39.55, 50.48],
    [1478.65, 543.5, 39.55, 50.48],
    [1362.9, 865.9, 51.5, 29.44],
    [1252.6, 562.4, 51.4, 29.44],
    [1163, 495.54, 52.4, 35.76],
    [1310.27, 766.3, 34.43, 48.4],
    [1261.27, 860.2, 34.33, 48.4],
    [1464.1, 717.1, 48.31, 47.5],
    [1340.78, 521.1, 34.95, 64],
    [1319.78, 672.33, 50.32, 35.97],
    [1456.89, 820.4, 24.87, 37.9],
    [1490.59, 644.7, 24.87, 37.9],
    [1409.08, 742.19, 21.92, 21.01],
    [1389.08, 603.29, 21.82, 21.01],
    [1431.5, 477.88, 22.87, 19.62],
    [1242.3, 780.22, 25.3, 16.87],
    [1182.74, 854.1, 16.94, 26.4],
    [1194.64, 647.5, 16.94, 26.4],
    [1296.44, 462.7, 16.94, 26.4],
    [850.15, 683.5, 39.55, 50.38],
    [1093.05, 538.1, 39.55, 50.48],
    [977.2, 860.6, 51.5, 29.34],
    [866.9, 557.1, 51.5, 29.34],
    [777.4, 490.24, 52.4, 35.76],
    [924.67, 760.9, 34.43, 48.5],
    [875.57, 854.8, 34.43, 48.4],
    [1078.5, 711.7, 48.21, 47.5],
    [955.18, 515.7, 34.95, 64],
    [934.08, 667.03, 50.32, 35.97],
    [1071.29, 815, 24.77, 37.9],
    [1104.99, 639.3, 24.77, 37.9],
    [1023.48, 736.79, 21.82, 21.01],
    [1003.38, 597.89, 21.92, 21.01],
    [1045.8, 472.48, 22.87, 19.62],
    [856.6, 774.82, 25.3, 16.87],
    [797.14, 848.7, 16.94, 26.4],
    [808.94, 642.1, 17.04, 26.4],
    [910.74, 457.3, 17.04, 26.4],
];
