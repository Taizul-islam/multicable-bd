from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, Text, JSON
from app.models.user import Base


class Plan(Base):
    __tablename__ = "plans"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(255), nullable=False)
    price = Column(Float, nullable=False)
    devices_count = Column(Integer, default=1, nullable=False)
    duration_months = Column(Integer, default=1, nullable=False)
    description = Column(Text, nullable=False)
    is_popular = Column(Boolean, default=False, nullable=False)
    active_subscribers = Column(Integer, default=0, nullable=False)
    trial_days = Column(Integer, default=0, nullable=False)
    features = Column(JSON, nullable=True)

    def __repr__(self):
        return f"<Plan id={self.id} name='{self.name}' price={self.price}>"


class UserSubscription(Base):
    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=False, index=True)
    user_name = Column(String(255), nullable=False)
    user_email = Column(String(255), nullable=False)
    plan_id = Column(Integer, nullable=False)
    plan_name = Column(String(255), nullable=False)
    devices_count = Column(Integer, default=1, nullable=False)
    price = Column(Float, nullable=False)
    started_at = Column(DateTime(timezone=True), nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    auto_renew = Column(Boolean, default=True, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    status = Column(String(50), default="Active", nullable=False)
    xtream_username = Column(String(100), nullable=True)
    xtream_password = Column(String(100), nullable=True)
    server_url = Column(String(255), nullable=True)
    max_connections = Column(Integer, default=1, nullable=False)

    def __repr__(self):
        return f"<UserSubscription id={self.id} user='{self.user_email}' plan='{self.plan_name}'>"


class Coupon(Base):
    __tablename__ = "coupons"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    code = Column(String(100), unique=True, index=True, nullable=False)
    discount_type = Column(String(50), default="percent", nullable=False)
    discount_amount = Column(Float, nullable=False)
    label = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    usage_count = Column(Integer, default=0, nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<Coupon id={self.id} code='{self.code}'>"


class ContactMessage(Base):
    __tablename__ = "contact_messages"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=True)
    subject = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    status = Column(String(50), default="Unread", nullable=False)
    sms_service_updates = Column(Boolean, default=False, nullable=False)
    sms_promotional_updates = Column(Boolean, default=False, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<ContactMessage id={self.id} sender='{self.email}'>"


class BlogPost(Base):
    __tablename__ = "blog_posts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(500), nullable=False)
    slug = Column(String(500), unique=True, index=True, nullable=False)
    author = Column(String(255), default="Multicable BD Team", nullable=False)
    category = Column(String(255), default="Streaming Tips", nullable=False)
    image = Column(Text, nullable=True)
    excerpt = Column(Text, nullable=False)
    content = Column(Text, nullable=False)
    comments_count = Column(Integer, default=0, nullable=False)
    published_date = Column(String(100), nullable=False)
    is_published = Column(Boolean, default=True, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<BlogPost id={self.id} slug='{self.slug}'>"


class Faq(Base):
    __tablename__ = "faqs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    category = Column(String(255), default="General", nullable=False)
    order_num = Column(Integer, default=0, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<Faq id={self.id} category='{self.category}'>"


class AppRelease(Base):
    __tablename__ = "app_releases"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    platform = Column(String(255), nullable=False)
    version = Column(String(100), nullable=False)
    download_url = Column(Text, nullable=False)
    downloader_code = Column(String(100), nullable=True)
    file_size = Column(String(100), nullable=True)
    notes = Column(Text, nullable=True)
    downloads_count = Column(Integer, default=0, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<AppRelease id={self.id} platform='{self.platform}'>"


class SupportedDevice(Base):
    __tablename__ = "supported_devices"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(255), nullable=False)
    category = Column(String(255), default="Smart TV", nullable=False)
    image_url = Column(Text, nullable=True)
    is_tbox = Column(Boolean, default=False, nullable=False)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    order_num = Column(Integer, default=0, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<SupportedDevice id={self.id} name='{self.name}'>"


class XtreamSetting(Base):
    __tablename__ = "xtream_settings"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    server_url = Column(String(500), default="", nullable=False)
    test_username = Column(String(255), default="", nullable=False)
    test_password = Column(String(255), default="", nullable=False)
    real_username = Column(String(255), default="", nullable=False)
    real_password = Column(String(255), default="", nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<XtreamSetting id={self.id}>"


class IptvChannel(Base):
    __tablename__ = "iptv_channels"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(255), nullable=False)
    slug = Column(String(255), unique=True, index=True, nullable=False)
    category = Column(String(255), default="Sports", nullable=False)
    source_url = Column(Text, nullable=False)
    bitrate = Column(String(100), default="5.0 Mbps (H.264)", nullable=True)
    logo_url = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<IptvChannel id={self.id} name='{self.name}'>"


class IptvCategory(Base):
    __tablename__ = "iptv_categories"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(255), unique=True, nullable=False)
    slug = Column(String(255), unique=True, index=True, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<IptvCategory id={self.id} name='{self.name}'>"


class ContactInfo(Base):
    __tablename__ = "contact_info"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    phone_1 = Column(String(50), default="", nullable=False)
    phone_2 = Column(String(50), default="", nullable=False)
    email_1 = Column(String(255), default="", nullable=False)
    email_2 = Column(String(255), default="", nullable=False)
    address = Column(String(500), default="", nullable=False)
    facebook_url = Column(String(500), default="", nullable=False)
    twitter_url = Column(String(500), default="", nullable=False)
    instagram_url = Column(String(500), default="", nullable=False)
    youtube_url = Column(String(500), default="", nullable=False)
    whatsapp_number = Column(String(50), default="", nullable=False)
    telegram_url = Column(String(500), default="", nullable=False)
    linkedin_url = Column(String(500), default="", nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<ContactInfo id={self.id} email_1='{self.email_1}'>"


class HeroSlide(Base):
    __tablename__ = "hero_slides"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    badge = Column(String(255), default="ENTERTAINMENT IN HD", nullable=False)
    headline = Column(Text, nullable=False)
    description = Column(Text, nullable=False)
    bg_image = Column(Text, nullable=False)
    order_num = Column(Integer, default=0, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<HeroSlide id={self.id} badge='{self.badge}'>"


class AboutPageContent(Base):
    __tablename__ = "about_page_content"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    hero_title = Column(String(255), default="About Us", nullable=False)
    hero_bg_image = Column(Text, nullable=False)

    story_badge = Column(String(255), default="ABOUT US", nullable=False)
    story_title = Column(String(500), default="We Listen & Work Together for a Great Experience", nullable=False)
    story_p1 = Column(Text, nullable=False)
    story_p2 = Column(Text, nullable=False)
    story_features_json = Column(Text, default="[]", nullable=False)
    story_image_1 = Column(Text, nullable=False)
    story_image_2 = Column(Text, nullable=False)
    story_price_label = Column(String(255), default="From $39.99 / month", nullable=False)

    stats_json = Column(Text, default="[]", nullable=False)

    pillars_badge = Column(String(255), default="OUR PILLARS", nullable=False)
    pillars_title = Column(String(500), default="Built On Quality & Trust", nullable=False)
    pillars_subtitle = Column(Text, default="Discover the core technology and customer-first values that power Multicable BD.", nullable=False)
    pillars_json = Column(Text, default="[]", nullable=False)

    vod_badge = Column(String(255), default="FROM THE LIBRARY", nullable=False)
    vod_title = Column(Text, default="Watch unlimited movies and series anytime with our Video on Demand service.", nullable=False)
    vod_bg_image = Column(Text, nullable=False)
    vod_button_text = Column(String(255), default="Let's get started", nullable=False)

    testimonials_json = Column(Text, default="[]", nullable=False)

    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<AboutPageContent id={self.id} title='{self.story_title}'>"


class TvAppSlide(Base):
    __tablename__ = "tv_app_slides"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(255), nullable=False)
    image_url = Column(Text, nullable=False)
    target_type = Column(String(100), default="category", nullable=False)
    target_value = Column(String(500), default="", nullable=False)
    order_num = Column(Integer, default=0, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<TvAppSlide id={self.id} title='{self.title}'>"


class TermsClause(Base):
    __tablename__ = "terms_clauses"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    section_num = Column(Integer, default=1, nullable=False)
    title = Column(String(255), nullable=False)
    content = Column(Text, nullable=False)
    is_alert = Column(Boolean, default=False, nullable=False)
    order_num = Column(Integer, default=0, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<TermsClause id={self.id} title='{self.title}'>"


class PrivacyClause(Base):
    __tablename__ = "privacy_clauses"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    section_num = Column(Integer, default=1, nullable=False)
    title = Column(String(255), nullable=False)
    content = Column(Text, nullable=False)
    order_num = Column(Integer, default=0, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<PrivacyClause id={self.id} title='{self.title}'>"


class MoviesPageContent(Base):
    __tablename__ = "movies_page_content"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    hero_title = Column(String(255), default="Movies & Series", nullable=False)
    hero_bg_image = Column(Text, nullable=False)

    services_badge = Column(String(255), default="OUR SERVICES", nullable=False)
    services_title = Column(String(500), default="Movies & Series On Demand", nullable=False)
    services_cards_json = Column(Text, default="[]", nullable=False)

    facility_badge = Column(String(255), default="OUR FACILITY", nullable=False)
    facility_title = Column(String(500), default="The Best On-Demand Experience for Movies & Series", nullable=False)
    facility_description = Column(Text, nullable=False)
    facility_features_json = Column(Text, default="[]", nullable=False)
    facility_image = Column(Text, nullable=False)
    facility_price_tag = Column(String(255), default="$39.99 PER MONTH", nullable=False)

    vod_badge = Column(String(255), default="FROM THE LIBRARY", nullable=False)
    vod_title = Column(Text, default="Watch unlimited movies and series anytime with our Video on Demand service.", nullable=False)
    vod_bg_image = Column(Text, nullable=False)
    vod_button_text = Column(String(255), default="Let's get started", nullable=False)

    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<MoviesPageContent id={self.id} title='{self.facility_title}'>"


class UserDeviceSession(Base):
    __tablename__ = "user_device_sessions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=False, index=True)
    user_email = Column(String(255), nullable=False, index=True)
    device_id = Column(String(255), nullable=False, index=True)
    device_name = Column(String(255), nullable=False)
    device_type = Column(String(100), default="Android TV", nullable=False)
    ip_address = Column(String(100), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    last_ping_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<UserDeviceSession id={self.id} user='{self.user_email}' device='{self.device_name}'>"


class Reseller(Base):
    __tablename__ = "resellers"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    phone = Column(String(50), nullable=True)
    credits_balance = Column(Float, default=0.0, nullable=False)
    tier = Column(String(100), default="Gold Reseller", nullable=False)
    commission_rate = Column(Float, default=15.0, nullable=False)
    active_sub_clients = Column(Integer, default=0, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<Reseller id={self.id} name='{self.name}' credits={self.credits_balance}>"


class ResellerClient(Base):
    __tablename__ = "reseller_clients"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    reseller_id = Column(Integer, nullable=False, index=True)
    reseller_name = Column(String(255), nullable=False)
    client_name = Column(String(255), nullable=False)
    client_email = Column(String(255), nullable=False)
    plan_name = Column(String(255), default="Ultimate Stream Plan", nullable=False)
    xtream_username = Column(String(100), nullable=False)
    max_connections = Column(Integer, default=1, nullable=False)
    status = Column(String(50), default="Active", nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self):
        return f"<ResellerClient id={self.id} reseller='{self.reseller_name}' client='{self.client_name}'>"
