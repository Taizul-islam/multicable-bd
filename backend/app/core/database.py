import logging
from typing import AsyncGenerator
from datetime import datetime, timedelta, timezone
from sqlalchemy import text, select
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from app.core.config import settings
from app.models import Base, TvAppSlide, IptvCategory, IptvChannel

logger = logging.getLogger("uvicorn")


def get_async_engine():
    """Creates SQLAlchemy Async Engine with fallback to local SQLite if PostgreSQL connection fails."""
    try:
        engine = create_async_engine(
            settings.DATABASE_URL,
            echo=False,
            future=True,
            pool_pre_ping=True,
        )
        logger.info(f"Initialized Async PostgreSQL Engine: {settings.DATABASE_URL.split('@')[-1]}")
        return engine
    except Exception as e:
        logger.warning(
            f"Failed to create Async PostgreSQL engine ({e}). Falling back to local SQLite aiosqlite database."
        )
        return create_async_engine("sqlite+aiosqlite:///./multicable_fallback.db", echo=False)


engine = get_async_engine()
AsyncSessionLocal = async_sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI request dependency yielding an AsyncSession."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()


async def init_db():
    """Creates database tables asynchronously and applies schema migrations."""
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
            # Ensure columns and data types match required limits
            await conn.execute(text("""
                CREATE TABLE IF NOT EXISTS iptv_channels (
                    id SERIAL PRIMARY KEY,
                    name VARCHAR(255) NOT NULL,
                    slug VARCHAR(255) UNIQUE NOT NULL,
                    category VARCHAR(255) DEFAULT 'Sports' NOT NULL,
                    source_url TEXT NOT NULL,
                    bitrate VARCHAR(100) DEFAULT '5.0 Mbps (H.264)',
                    logo_url TEXT,
                    is_active BOOLEAN DEFAULT TRUE NOT NULL,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
                );
            """))
            await conn.execute(text("""
                CREATE TABLE IF NOT EXISTS iptv_categories (
                    id SERIAL PRIMARY KEY,
                    name VARCHAR(255) UNIQUE NOT NULL,
                    slug VARCHAR(255) UNIQUE NOT NULL,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
                );
            """))
            await conn.execute(text("""
                CREATE TABLE IF NOT EXISTS user_device_sessions (
                    id SERIAL PRIMARY KEY,
                    user_id INTEGER NOT NULL,
                    user_email VARCHAR(255) NOT NULL,
                    device_id VARCHAR(255) NOT NULL,
                    device_name VARCHAR(255) NOT NULL,
                    device_type VARCHAR(100) DEFAULT 'Android TV' NOT NULL,
                    ip_address VARCHAR(100),
                    is_active BOOLEAN DEFAULT TRUE NOT NULL,
                    last_ping_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
                );
            """))
            await conn.execute(text("""
                CREATE TABLE IF NOT EXISTS resellers (
                    id SERIAL PRIMARY KEY,
                    name VARCHAR(255) NOT NULL,
                    email VARCHAR(255) UNIQUE NOT NULL,
                    phone VARCHAR(50),
                    credits_balance DOUBLE PRECISION DEFAULT 0.0 NOT NULL,
                    tier VARCHAR(100) DEFAULT 'Gold Reseller' NOT NULL,
                    commission_rate DOUBLE PRECISION DEFAULT 15.0 NOT NULL,
                    active_sub_clients INTEGER DEFAULT 0 NOT NULL,
                    is_active BOOLEAN DEFAULT TRUE NOT NULL,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
                );
            """))
            await conn.execute(text("""
                CREATE TABLE IF NOT EXISTS reseller_clients (
                    id SERIAL PRIMARY KEY,
                    reseller_id INTEGER NOT NULL,
                    reseller_name VARCHAR(255) NOT NULL,
                    client_name VARCHAR(255) NOT NULL,
                    client_email VARCHAR(255) NOT NULL,
                    plan_name VARCHAR(255) DEFAULT 'Ultimate Stream Plan' NOT NULL,
                    xtream_username VARCHAR(100) NOT NULL,
                    max_connections INTEGER DEFAULT 1 NOT NULL,
                    status VARCHAR(50) DEFAULT 'Active' NOT NULL,
                    is_active BOOLEAN DEFAULT TRUE NOT NULL,
                    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
                );
            """))
            await conn.execute(text("""
                CREATE TABLE IF NOT EXISTS tv_app_slides (
                    id SERIAL PRIMARY KEY,
                    title VARCHAR(255) NOT NULL,
                    image_url TEXT NOT NULL,
                    target_type VARCHAR(100) DEFAULT 'category' NOT NULL,
                    target_value VARCHAR(500) DEFAULT '' NOT NULL,
                    order_num INTEGER DEFAULT 0 NOT NULL,
                    is_active BOOLEAN DEFAULT TRUE NOT NULL,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
                );
            """))
            await conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_code VARCHAR(10);"))
            await conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_code_expires_at TIMESTAMP WITH TIME ZONE;"))
            await conn.execute(text("ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS sms_service_updates BOOLEAN DEFAULT FALSE NOT NULL;"))
            await conn.execute(text("ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS sms_promotional_updates BOOLEAN DEFAULT FALSE NOT NULL;"))
            await conn.execute(text("ALTER TABLE blog_posts ALTER COLUMN image TYPE TEXT;"))
            await conn.execute(text("ALTER TABLE supported_devices ALTER COLUMN image_url TYPE TEXT;"))
            await conn.execute(text("ALTER TABLE app_releases ALTER COLUMN download_url TYPE TEXT;"))
            await conn.execute(text("ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS xtream_username VARCHAR(100);"))
            await conn.execute(text("ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS xtream_password VARCHAR(100);"))
            await conn.execute(text("ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS server_url VARCHAR(255);"))
            await conn.execute(text("ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS max_connections INTEGER DEFAULT 1 NOT NULL;"))
            await conn.execute(text("ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Active' NOT NULL;"))
            await conn.execute(text("ALTER TABLE plans ADD COLUMN IF NOT EXISTS trial_days INTEGER DEFAULT 0 NOT NULL;"))

        # Seed default TV app slides into DB if empty or has only 1 dummy slide
        async with AsyncSessionLocal() as session:
            result = await session.execute(select(TvAppSlide))
            existing_slides = result.scalars().all()
            if not existing_slides or len(existing_slides) <= 1:
                await session.execute(text("DELETE FROM tv_app_slides;"))
                from app.api.v1.endpoints.admin import INITIAL_TV_APP_SLIDES
                for s in INITIAL_TV_APP_SLIDES:
                    db_slide = TvAppSlide(
                        id=s.id,
                        title=s.title,
                        image_url=s.image_url,
                        target_type=s.target_type,
                        target_value=s.target_value,
                        order_num=s.order_num,
                        is_active=s.is_active,
                    )
                    session.add(db_slide)
                await session.commit()
                logger.info("Reset and seeded 5 default TV app carousel slides into PostgreSQL DB.")

        # Seed default Subscription Package Plans into DB if empty
        async with AsyncSessionLocal() as session:
            from app.models import Plan
            result = await session.execute(select(Plan))
            existing_plans = result.scalars().all()
            if not existing_plans:
                default_plans = [
                    Plan(
                        name="Test 1",
                        price=39.99,
                        devices_count=1,
                        duration_months=1,
                        description="1 Device Streaming Access",
                        is_popular=True,
                        active_subscribers=0,
                        trial_days=0,
                        features=["1000+ HD Channels", "1 Device Limit", "24/7 Support"],
                    ),
                    Plan(
                        name="Pro Multi-Screen Plan",
                        price=19.99,
                        devices_count=3,
                        duration_months=1,
                        description="3 Simultaneous Devices Access for Family & Multi-Room.",
                        is_popular=False,
                        active_subscribers=0,
                        trial_days=0,
                        features=["1000+ HD Channels", "3 Devices Limit", "VOD Movie Library", "Priority Support"],
                    ),
                    Plan(
                        name="Ultimate Family Plan",
                        price=49.99,
                        devices_count=5,
                        duration_months=1,
                        description="5 Simultaneous Devices Access with Full HD & 4K Streaming.",
                        is_popular=False,
                        active_subscribers=0,
                        trial_days=0,
                        features=["1000+ HD Channels", "5 Devices Limit", "Full VOD & Series", "Dedicated Server Line"],
                    ),
                ]
                for p in default_plans:
                    session.add(p)
                await session.commit()
                logger.info("Seeded default subscription package plans into PostgreSQL DB.")

        # Seed default Resellers and Sub-Clients if empty
        async with AsyncSessionLocal() as session:
            from app.models import Reseller, ResellerClient
            reseller_res = await session.execute(select(Reseller))
            existing_resellers = reseller_res.scalars().all()
            if not existing_resellers:
                default_resellers = [
                    Reseller(
                        name="Proyazan Global Media Reseller",
                        email="globalreseller@proyazan.com",
                        phone="+8801700998877",
                        credits_balance=1850.00,
                        tier="Master Reseller",
                        commission_rate=20.0,
                        active_sub_clients=42,
                        is_active=True,
                    ),
                    Reseller(
                        name="Digital Streaming Partners BD",
                        email="partners@multicablebd.com",
                        phone="+8801811223344",
                        credits_balance=750.50,
                        tier="Gold Reseller",
                        commission_rate=15.0,
                        active_sub_clients=18,
                        is_active=True,
                    ),
                    Reseller(
                        name="EuroStream IPTV Services",
                        email="euroreseller@proyazan.com",
                        phone="+447911123456",
                        credits_balance=320.00,
                        tier="Silver Reseller",
                        commission_rate=10.0,
                        active_sub_clients=9,
                        is_active=True,
                    ),
                ]
                for r in default_resellers:
                    session.add(r)
                await session.commit()

                now_dt = datetime.now(timezone.utc)
                sample_clients = [
                    ResellerClient(
                        reseller_id=1,
                        reseller_name="Proyazan Global Media Reseller",
                        client_name="Kazi Rahman",
                        client_email="kazirahman@gmail.com",
                        plan_name="Pro Multi-Screen Plan",
                        xtream_username="kazirahman",
                        max_connections=3,
                        status="Active",
                        is_active=True,
                        expires_at=now_dt + timedelta(days=120),
                    ),
                    ResellerClient(
                        reseller_id=1,
                        reseller_name="Proyazan Global Media Reseller",
                        client_name="Tanvir Hossain",
                        client_email="tanvirhossain@gmail.com",
                        plan_name="Ultimate Family Plan",
                        xtream_username="tanvirhossain",
                        max_connections=5,
                        status="Active",
                        is_active=True,
                        expires_at=now_dt + timedelta(days=365),
                    ),
                ]
                for c in sample_clients:
                    session.add(c)
                await session.commit()
                logger.info("Seeded default reseller partner profiles into PostgreSQL DB.")

        # Ensure PostgreSQL auto-increment sequences are synced with MAX(id)
        async with AsyncSessionLocal() as session:
            try:
                await session.execute(text("SELECT setval('tv_app_slides_id_seq', (SELECT COALESCE(MAX(id), 0) FROM tv_app_slides));"))
                await session.execute(text("SELECT setval('plans_id_seq', (SELECT COALESCE(MAX(id), 0) FROM plans));"))
                await session.execute(text("SELECT setval('subscriptions_id_seq', (SELECT COALESCE(MAX(id), 0) FROM subscriptions));"))
                await session.execute(text("SELECT setval('resellers_id_seq', (SELECT COALESCE(MAX(id), 0) FROM resellers));"))
                await session.execute(text("SELECT setval('reseller_clients_id_seq', (SELECT COALESCE(MAX(id), 0) FROM reseller_clients));"))
                await session.commit()
            except Exception as seq_err:
                logger.warning(f"Could not sync PostgreSQL sequences: {seq_err}")

        # Seed default IPTV categories if empty
        async with AsyncSessionLocal() as session:
            result = await session.execute(select(IptvCategory))
            existing_cats = result.scalars().all()
            if not existing_cats:
                default_cats = ["Sports", "News", "Entertainment", "Movies", "Kids"]
                for c_name in default_cats:
                    session.add(IptvCategory(name=c_name, slug=c_name.lower().replace(" ", "_")))
                await session.commit()
                logger.info("Seeded default IPTV categories into DB.")

        # Seed default IPTV channels if empty
        async with AsyncSessionLocal() as session:
            result = await session.execute(select(IptvChannel))
            existing_chans = result.scalars().all()
            if not existing_chans:
                default_channels = [
                    {
                        "name": "Red Bull TV HD",
                        "slug": "redbull_tv",
                        "category": "Sports",
                        "source_url": "https://rbmn-live.akamaized.net/hls/live/590964/redbull-app-ios/master.m3u8",
                        "bitrate": "5.5 Mbps (H.264)",
                        "logo_url": "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=200&q=80",
                    },
                    {
                        "name": "NASA TV HD",
                        "slug": "nasa_tv",
                        "category": "News",
                        "source_url": "https://nasa-i.akamaihd.net/hls/live/508275/NASA-TV-HD/master.m3u8",
                        "bitrate": "5.0 Mbps (H.264)",
                        "logo_url": "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=200&q=80",
                    },
                    {
                        "name": "Big Buck Bunny 1080p",
                        "slug": "big_buck_bunny",
                        "category": "Movies",
                        "source_url": "https://test-streams.mux.dev/x364dhcp/pl.m3u8",
                        "bitrate": "3.5 Mbps (H.264)",
                        "logo_url": "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=200&q=80",
                    },
                    {
                        "name": "Tears of Steel Cinema",
                        "slug": "tears_of_steel",
                        "category": "Entertainment",
                        "source_url": "https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8",
                        "bitrate": "6.2 Mbps (H.264)",
                        "logo_url": "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=200&q=80",
                    },
                ]
                for ch in default_channels:
                    session.add(IptvChannel(**ch))
                await session.commit()
                logger.info("Seeded default working IPTV test channels into DB.")

        logger.info("Database schema initialized successfully.")
    except Exception as e:
        logger.warning(
            f"PostgreSQL connection note ({e}). Initializing fallback SQLite database for local offline testing."
        )
        fallback_engine = create_async_engine("sqlite+aiosqlite:///./multicable_fallback.db", echo=False)
        async with fallback_engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
            async with async_sessionmaker(bind=fallback_engine, class_=AsyncSession)() as session:
                result = await session.execute(select(TvAppSlide))
                existing_slides = result.scalars().all()
                if not existing_slides:
                    from app.api.v1.endpoints.admin import INITIAL_TV_APP_SLIDES
                    for s in INITIAL_TV_APP_SLIDES:
                        db_slide = TvAppSlide(
                            title=s.title,
                            image_url=s.image_url,
                            target_type=s.target_type,
                            target_value=s.target_value,
                            order_num=s.order_num,
                            is_active=s.is_active,
                        )
                        session.add(db_slide)
                    await session.commit()
