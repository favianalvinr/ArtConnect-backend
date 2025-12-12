CREATE TABLE "Users" (
    "id" SERIAL PRIMARY KEY,
    "name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL UNIQUE,
    "password" VARCHAR(255), -- Bisa NULL jika login via Google
    "googleId" VARCHAR(255) UNIQUE, -- ID unik dari Google
    "authProvider" VARCHAR(50) DEFAULT 'local', -- 'local' atau 'google'
    "bio" TEXT,
    "avatar" VARCHAR(255) DEFAULT 'https://ui-avatars.com/api/?name=User&background=random',
    "createdAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. TABEL ARTWORKS (KARYA)
-- Menyimpan data karya seni yang diupload user
CREATE TABLE "Artworks" (
    "id" SERIAL PRIMARY KEY,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "imageUrl" VARCHAR(255) NOT NULL,
    "category" VARCHAR(100),
    "likes" INTEGER DEFAULT 0,
    "UserId" INTEGER REFERENCES "Users"("id") ON DELETE SET NULL ON UPDATE CASCADE, -- Relasi ke User
    "createdAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. TABEL EVENTS (PAMERAN)
-- Tabel Users (untuk pengguna biasa dan admin)
CREATE TABLE "Users" (
    "id" SERIAL PRIMARY KEY,
    "name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) UNIQUE NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "bio" TEXT,
    "avatar" VARCHAR(255),
    "role" VARCHAR(50) DEFAULT 'user', -- 'user' atau 'admin'
    "createdAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Artworks (karya seni)
CREATE TABLE "Artworks" (
    "id" SERIAL PRIMARY KEY,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "imageUrl" VARCHAR(255) NOT NULL,
    "category" VARCHAR(100),
    "likes" INTEGER DEFAULT 0,
    "UserId" INTEGER REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "createdAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Events (pameran/event)
CREATE TABLE "Events" (
    "id" SERIAL PRIMARY KEY,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "date" VARCHAR(255), -- Disimpan string untuk fleksibilitas format frontend
    "location" VARCHAR(255),
    "imageUrl" VARCHAR(255),
    "price" INTEGER DEFAULT 0,
    "organizerName" VARCHAR(255),
    "UserId" INTEGER REFERENCES "Users"("id") ON DELETE SET NULL ON UPDATE CASCADE, -- Relasi ke User (Organizer)
    "createdAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Likes (untuk like karya)
CREATE TABLE "ArtLikes" (
    "id" SERIAL PRIMARY KEY,
    "UserId" INTEGER NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE,
    "ArtId" INTEGER NOT NULL REFERENCES "Artworks"("id") ON DELETE CASCADE,
    "createdAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE("UserId", "ArtId") -- Satu user hanya bisa like sekali per karya
);

-- Tabel Komentar (untuk komentar di karya)
CREATE TABLE "ArtComments" (
    "id" SERIAL PRIMARY KEY,
    "content" TEXT NOT NULL,
    "UserId" INTEGER NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE,
    "ArtId" INTEGER NOT NULL REFERENCES "Artworks"("id") ON DELETE CASCADE,
    "createdAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Pendaftaran Event
CREATE TABLE "EventRegistrations" (
    "id" SERIAL PRIMARY KEY,
    "UserId" INTEGER NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE,
    "EventId" INTEGER NOT NULL REFERENCES "Events"("id") ON DELETE CASCADE,
    "createdAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE("UserId", "EventId") -- Satu user hanya bisa daftar sekali per event
);

-- Tabel Relasi Event - Karya (many-to-many)
CREATE TABLE "EventArtworks" (
    "id" SERIAL PRIMARY KEY,
    "EventId" INTEGER NOT NULL REFERENCES "Events"("id") ON DELETE CASCADE,
    "ArtId" INTEGER NOT NULL REFERENCES "Artworks"("id") ON DELETE CASCADE,
    "createdAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE("EventId", "ArtId") -- Satu karya hanya bisa ditambahkan sekali ke event
);

-- Indexing untuk performa query
CREATE INDEX idx_artworks_userid ON "Artworks"("UserId");
CREATE INDEX idx_artlikes_userid ON "ArtLikes"("UserId");
CREATE INDEX idx_artlikes_artid ON "ArtLikes"("ArtId");
CREATE INDEX idx_artcomments_artid ON "ArtComments"("ArtId");
CREATE INDEX idx_eventregistrations_eventid ON "EventRegistrations"("EventId");
CREATE INDEX idx_eventartworks_eventid ON "EventArtworks"("EventId");
CREATE INDEX idx_eventartworks_artid ON "EventArtworks"("ArtId");
CREATE INDEX idx_events_userid ON "Events"("UserId");