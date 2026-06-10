// =============================================================
//  Collect Star Game — game.js
//  Engine : Phaser 3.55.2
// =============================================================

// ─── Konfigurasi Game ────────────────────────────────────────

const CONFIG = {
    type    : Phaser.AUTO,
    width   : 800,
    height  : 600,
    physics : {
        default : 'arcade',
        arcade  : {
            gravity : { y: 300 },
            debug   : false
        }
    },
    scene : {
        preload : preload,
        create  : create,
        update  : update
    }
};

// ─── State Global ─────────────────────────────────────────────

let player;
let stars;
let platforms;
let cursors;
let scoreText;
let score = 0;

// ─── Konstanta ────────────────────────────────────────────────

const PLAYER = {
    startX   : 100,
    startY   : 450,
    bounce   : 0.2,
    speedX   : 160,
    jumpForce: 330
};

const STAR_COUNT  = 11;   // repeat: 11 → total 12 bintang
const STAR_STEP_X = 70;
const SCORE_PER_STAR = 10;

// ─── Inisialisasi Game ────────────────────────────────────────

const game = new Phaser.Game(CONFIG);

// =============================================================
//  PRELOAD — Muat semua aset sebelum scene dimulai
// =============================================================

function preload() {
    this.load.image('sky',    'assets/sky.png');
    this.load.image('ground', 'assets/platform.png');
    this.load.image('star',   'assets/star.png');

    this.load.spritesheet('dude', 'assets/dude.png', {
        frameWidth  : 32,
        frameHeight : 48
    });
}

// =============================================================
//  CREATE — Buat semua objek saat scene pertama kali dijalankan
// =============================================================

function create() {
    createBackground.call(this);
    createPlatforms.call(this);
    createPlayer.call(this);
    createAnimations.call(this);
    createStars.call(this);
    createUI.call(this);
    createColliders.call(this);

    // Simpan referensi cursor keyboard
    cursors = this.input.keyboard.createCursorKeys();
}

// ─── Fungsi Pembantu Create ───────────────────────────────────

function createBackground() {
    this.add.image(400, 300, 'sky');
}

function createPlatforms() {
    platforms = this.physics.add.staticGroup();

    // Lantai utama (discale 2× agar memenuhi lebar layar)
    platforms.create(400, 568, 'ground').setScale(2).refreshBody();

    // Platform melayang
    platforms.create(600, 400, 'ground');
    platforms.create( 50, 250, 'ground');
    platforms.create(750, 220, 'ground');
}

function createPlayer() {
    player = this.physics.add.sprite(PLAYER.startX, PLAYER.startY, 'dude');
    player.setBounce(PLAYER.bounce);
    player.setCollideWorldBounds(true);
}

function createAnimations() {
    // Animasi lari ke kiri
    this.anims.create({
        key    : 'left',
        frames : this.anims.generateFrameNumbers('dude', { start: 0, end: 3 }),
        frameRate: 10,
        repeat : -1
    });

    // Animasi diam (menghadap depan)
    this.anims.create({
        key    : 'turn',
        frames : [{ key: 'dude', frame: 4 }],
        frameRate: 20
    });

    // Animasi lari ke kanan
    this.anims.create({
        key    : 'right',
        frames : this.anims.generateFrameNumbers('dude', { start: 5, end: 8 }),
        frameRate: 10,
        repeat : -1
    });
}

function createStars() {
    stars = this.physics.add.group({
        key    : 'star',
        repeat : STAR_COUNT,
        setXY  : { x: 12, y: 0, stepX: STAR_STEP_X }
    });

    // Beri pantulan acak pada setiap bintang
    stars.children.iterate(function (star) {
        star.setBounceY(Phaser.Math.FloatBetween(0.4, 0.8));
    });
}

function createUI() {
    scoreText = this.add.text(16, 16, 'Score: 0', {
        fontSize: '32px',
        fill    : '#000'
    });
}

function createColliders() {
    this.physics.add.collider(player, platforms);
    this.physics.add.collider(stars,  platforms);

    // Deteksi overlap player dengan bintang → panggil collectStar
    this.physics.add.overlap(player, stars, collectStar, null, this);
}

// =============================================================
//  UPDATE — Dipanggil setiap frame
// =============================================================

function update() {
    handlePlayerMovement();
}

// ─── Fungsi Pembantu Update ───────────────────────────────────

function handlePlayerMovement() {
    if (cursors.left.isDown) {
        player.setVelocityX(-PLAYER.speedX);
        player.anims.play('left', true);

    } else if (cursors.right.isDown) {
        player.setVelocityX(PLAYER.speedX);
        player.anims.play('right', true);

    } else {
        player.setVelocityX(0);
        player.anims.play('turn');
    }

    // Lompat hanya saat menyentuh tanah
    if (cursors.up.isDown && player.body.touching.down) {
        player.setVelocityY(-PLAYER.jumpForce);
    }
}

// =============================================================
//  EVENT HANDLERS
// =============================================================

/**
 * Dipanggil ketika player menyentuh bintang.
 * @param {Phaser.GameObjects.GameObject} _player
 * @param {Phaser.GameObjects.GameObject} star
 */
function collectStar(_player, star) {
    // Nonaktifkan dan sembunyikan bintang yang diambil
    star.disableBody(true, true);

    // Tambah skor
    score += SCORE_PER_STAR;
    scoreText.setText('Score: ' + score);

    // Jika semua bintang habis, spawn ulang dari atas
    if (stars.countActive(true) === 0) {
        stars.children.iterate(function (star) {
            star.enableBody(true, star.x, 0, true, true);
        });
    }
}