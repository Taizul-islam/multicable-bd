"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import LogoutModal from "@/components/LogoutModal";
import AdminSidebar, { AdminTab } from "@/components/AdminSidebar";
import UserModal from "@/components/UserModal";
import DeleteUserModal from "@/components/DeleteUserModal";
import PlanModal from "@/components/PlanModal";
import AssignPlanModal from "@/components/AssignPlanModal";
import CouponModal from "@/components/CouponModal";
import BlogPostModal from "@/components/BlogPostModal";
import FaqModal from "@/components/FaqModal";
import AppReleaseModal from "@/components/AppReleaseModal";
import DeviceModal from "@/components/DeviceModal";
import HeroSlideModal from "@/components/HeroSlideModal";
import TvAppSlideModal from "@/components/TvAppSlideModal";
import TermsClauseModal from "@/components/TermsClauseModal";
import PrivacyClauseModal from "@/components/PrivacyClauseModal";

import { getCurrentUser, setCurrentUser, UserProfile } from "@/utils/googleAuth";
import {
  fetchAdminStats,
  fetchAdminUsers,
  fetchAdminPlans,
  fetchAdminSubscriptions,
  fetchPendingSubscriptions,
  approveSubscription,
  rejectSubscription,
  fetchAdminCoupons,
  fetchContactMessages,
  fetchBlogPosts,
  fetchFaqs,
  fetchAppReleases,
  fetchSupportedDevices,
  fetchXtreamSettings,
  updateXtreamSettings,
  fetchContactInfo,
  updateContactInfo,
  fetchAboutPageContent,
  updateAboutPageContent,
  uploadImageFile,
  fetchMoviesPageContent,
  updateMoviesPageContent,
  fetchHeroSlides,
  createHeroSlide,
  updateHeroSlide,
  toggleHeroSlideStatus,
  deleteHeroSlide,
  fetchTvAppSlides,
  createTvAppSlide,
  updateTvAppSlide,
  toggleTvAppSlideStatus,
  deleteTvAppSlide,
  fetchTermsClauses,
  createTermsClause,
  updateTermsClause,
  toggleTermsClauseStatus,
  deleteTermsClause,
  fetchPrivacyClauses,
  createPrivacyClause,
  updatePrivacyClause,
  togglePrivacyClauseStatus,
  deletePrivacyClause,
  updateAdminUserStatus,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  createAdminPlan,
  updateAdminPlan,
  deleteAdminPlan,
  assignUserSubscription,
  createAdminCoupon,
  updateAdminCoupon,
  toggleAdminCouponStatus,
  deleteAdminCoupon,
  updateMessageStatus,
  deleteContactMessage,
  createBlogPost,
  updateBlogPost,
  toggleBlogPostStatus,
  deleteBlogPost,
  createFaq,
  updateFaq,
  toggleFaqStatus,
  deleteFaq,
  createAppRelease,
  updateAppRelease,
  toggleAppReleaseStatus,
  deleteAppRelease,
  createSupportedDevice,
  updateSupportedDevice,
  toggleDeviceStatus,
  deleteSupportedDevice,
  AdminStats,
  AdminUser,
  AdminPlan,
  UserSubscription,
  AdminCoupon,
  ContactMessage,
  BlogPost,
  FaqItem,
  AppRelease,
  SupportedDevice,
  XtreamSettings,
  INITIAL_MOCK_XTREAM,
  ContactInfoSettings,
  INITIAL_MOCK_CONTACT_INFO,
  HeroSlide,
  AboutPageContentSettings,
  INITIAL_MOCK_ABOUT_CONTENT,
  MoviesPageContentSettings,
  INITIAL_MOCK_MOVIES_CONTENT,
  TvAppSlide,
  TermsClause,
  PrivacyClause,
} from "@/utils/adminApi";

export default function AdminPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [currentUser, setAdminUser] = useState<UserProfile | null>(null);

  // Stats, Users, Plans, Subscriptions, Coupons, Contact, Blog, FAQ, Apps & Devices State
  const [stats, setStats] = useState<AdminStats>({
    total_users: 0,
    active_users: 0,
    admin_users: 0,
    total_subscriptions: 0,
    active_services: 0,
    monthly_revenue: 0.0,
    system_status: "Operational",
  });
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [plans, setPlans] = useState<AdminPlan[]>([]);
  const [subscriptions, setSubscriptions] = useState<UserSubscription[]>([]);
  const [pendingSubscriptions, setPendingSubscriptions] = useState<UserSubscription[]>([]);

  const handleApproveSubscription = async (subId: number) => {
    const res = await approveSubscription(subId);
    if (res.success && res.subscription) {
      setPendingSubscriptions((prev) => prev.filter((s) => s.id !== subId));
      setSubscriptions((prev) => [res.subscription!, ...prev]);
      setStatusMessage(`Subscription #${subId} approved & Xtream credentials generated!`);
    } else {
      setStatusMessage(res.message || "Failed to approve subscription");
    }
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleRejectSubscription = async (subId: number) => {
    if (confirm(`Are you sure you want to reject subscription request #${subId}?`)) {
      const res = await rejectSubscription(subId);
      if (res.success) {
        setPendingSubscriptions((prev) => prev.filter((s) => s.id !== subId));
        setStatusMessage(`Subscription request #${subId} rejected.`);
      } else {
        setStatusMessage(res.message || "Failed to reject subscription");
      }
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [appReleases, setAppReleases] = useState<AppRelease[]>([]);
  const [supportedDevices, setSupportedDevices] = useState<SupportedDevice[]>([]);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [isHeroSlideModalOpen, setIsHeroSlideModalOpen] = useState(false);
  const [editingHeroSlide, setEditingHeroSlide] = useState<HeroSlide | null>(null);

  const [tvAppSlides, setTvAppSlides] = useState<TvAppSlide[]>([]);
  const [isTvSlideModalOpen, setIsTvSlideModalOpen] = useState(false);
  const [editingTvSlide, setEditingTvSlide] = useState<TvAppSlide | null>(null);

  const [termsClauses, setTermsClauses] = useState<TermsClause[]>([]);
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  const [editingTermsClause, setEditingTermsClause] = useState<TermsClause | null>(null);

  const [privacyClauses, setPrivacyClauses] = useState<PrivacyClause[]>([]);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [editingPrivacyClause, setEditingPrivacyClause] = useState<PrivacyClause | null>(null);
  const [xtreamSettings, setXtreamSettings] = useState<XtreamSettings>(INITIAL_MOCK_XTREAM);
  const [contactInfo, setContactInfo] = useState<ContactInfoSettings>(INITIAL_MOCK_CONTACT_INFO);
  const [aboutContent, setAboutContent] = useState<AboutPageContentSettings>(INITIAL_MOCK_ABOUT_CONTENT);
  const [savingAboutContent, setSavingAboutContent] = useState(false);
  const [uploadingAboutField, setUploadingAboutField] = useState<string | null>(null);

  const [moviesContent, setMoviesContent] = useState<MoviesPageContentSettings>(INITIAL_MOCK_MOVIES_CONTENT);
  const [savingMoviesContent, setSavingMoviesContent] = useState(false);
  const [uploadingMoviesField, setUploadingMoviesField] = useState<string | null>(null);
  const [savingContactInfo, setSavingContactInfo] = useState(false);
  const [savingXtream, setSavingXtream] = useState(false);
  const [showTestPassword, setShowTestPassword] = useState(false);
  const [showRealPassword, setShowRealPassword] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(true);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "admin" | "customer">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "suspended">("all");
  const [couponSearch, setCouponSearch] = useState("");
  const [contactSearch, setContactSearch] = useState("");
  const [contactStatusFilter, setContactStatusFilter] = useState<"all" | "Unread" | "Read" | "Replied">("all");
  const [blogSearch, setBlogSearch] = useState("");
  const [blogCategoryFilter, setBlogCategoryFilter] = useState("ALL");
  const [faqSearch, setFaqSearch] = useState("");
  const [faqCategoryFilter, setFaqCategoryFilter] = useState("ALL");
  const [appSearch, setAppSearch] = useState("");
  const [deviceSearch, setDeviceSearch] = useState("");
  const [deviceCategoryFilter, setDeviceCategoryFilter] = useState("ALL");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // User Modals State
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingUser, setDeletingUser] = useState<AdminUser | null>(null);

  // Plan & Assign Modals State
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<AdminPlan | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  // Coupon Modal State
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<AdminCoupon | null>(null);

  // Contact View Modal State
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [replyText, setReplyText] = useState("");

  // Blog Modal State
  const [isBlogModalOpen, setIsBlogModalOpen] = useState(false);
  const [editingBlogPost, setEditingBlogPost] = useState<BlogPost | null>(null);

  // FAQ Modal State
  const [isFaqModalOpen, setIsFaqModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);

  // App Release Modal State
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);
  const [editingAppRelease, setEditingAppRelease] = useState<AppRelease | null>(null);

  // Device Modal State
  const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<SupportedDevice | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);

    const activeUser = getCurrentUser();
    setAdminUser(activeUser);

    loadAdminData();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const loadAdminData = async () => {
    setLoadingUsers(true);
    const [
      fetchedStats,
      fetchedUsers,
      fetchedPlans,
      fetchedSubs,
      fetchedPending,
      fetchedCoupons,
      fetchedMsgs,
      fetchedPosts,
      fetchedFaqs,
      fetchedApps,
      fetchedDevs,
      fetchedXtream,
      fetchedContactInfo,
      fetchedHeroSlides,
      fetchedAboutContent,
      fetchedTvSlides,
      fetchedTerms,
      fetchedPrivacy,
      fetchedMoviesContent,
    ] = await Promise.all([
      fetchAdminStats(),
      fetchAdminUsers(),
      fetchAdminPlans(),
      fetchAdminSubscriptions(),
      fetchPendingSubscriptions(),
      fetchAdminCoupons(),
      fetchContactMessages(),
      fetchBlogPosts(),
      fetchFaqs(),
      fetchAppReleases(),
      fetchSupportedDevices(),
      fetchXtreamSettings(),
      fetchContactInfo(),
      fetchHeroSlides(),
      fetchAboutPageContent(),
      fetchTvAppSlides(),
      fetchTermsClauses(),
      fetchPrivacyClauses(),
      fetchMoviesPageContent(),
    ]);
    setStats(fetchedStats);
    setUsers(fetchedUsers);
    setPlans(fetchedPlans);
    setSubscriptions(fetchedSubs);
    setPendingSubscriptions(fetchedPending);
    setCoupons(fetchedCoupons);
    setContactMessages(fetchedMsgs);
    setBlogPosts(fetchedPosts);
    setFaqs(fetchedFaqs);
    setAppReleases(fetchedApps);
    setSupportedDevices(fetchedDevs);
    setXtreamSettings(fetchedXtream);
    setContactInfo(fetchedContactInfo);
    setHeroSlides(fetchedHeroSlides);
    setAboutContent(fetchedAboutContent);
    setTvAppSlides(fetchedTvSlides);
    setTermsClauses(fetchedTerms);
    setPrivacyClauses(fetchedPrivacy);
    setMoviesContent(fetchedMoviesContent);
    setLoadingUsers(false);
  };

  const handleDevModeAdminEnable = () => {
    const updatedUser: UserProfile = {
      name: currentUser?.name || "Admin User",
      email: currentUser?.email || "admin@multicablebd.com",
      picture: currentUser?.picture,
      provider: currentUser?.provider || "email",
      is_admin: true,
    };
    setCurrentUser(updatedUser);
    setAdminUser(updatedUser);
    setStatusMessage("Dev Mode Admin privileges enabled!");
    setTimeout(() => setStatusMessage(null), 4000);
  };

  // --- USER HANDLERS ---
  const handleOpenAddUser = () => {
    setEditingUser(null);
    setIsUserModalOpen(true);
  };

  const handleOpenEditUser = (user: AdminUser) => {
    setEditingUser(user);
    setIsUserModalOpen(true);
  };

  const handleOpenDeleteUser = (user: AdminUser) => {
    setDeletingUser(user);
    setIsDeleteModalOpen(true);
  };

  const handleSaveUser = async (formData: {
    name: string;
    email: string;
    password?: string;
    phone?: string;
    is_admin: boolean;
    is_active: boolean;
  }) => {
    if (editingUser) {
      const res = await updateAdminUser(editingUser.id, formData);
      if (res.success && res.user) {
        const updated = res.user;
        setUsers((prev) =>
          prev.map((u) => (u.id === updated.id ? { ...u, ...updated } : u))
        );
        setStatusMessage(`User #${updated.id} (${updated.email}) updated successfully.`);
      } else {
        throw new Error(res.message || "Failed to update user");
      }
    } else {
      if (!formData.password) throw new Error("Password is required for new users.");
      const res = await createAdminUser({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        is_admin: formData.is_admin,
        is_active: formData.is_active,
      });

      if (res.success && res.user) {
        setUsers((prev) => [res.user!, ...prev]);
        setStats((prev) => ({
          ...prev,
          total_users: prev.total_users + 1,
          active_users: formData.is_active ? prev.active_users + 1 : prev.active_users,
          admin_users: formData.is_admin ? prev.admin_users + 1 : prev.admin_users,
        }));
        setStatusMessage(`New user account ${res.user.email} created successfully!`);
      } else {
        throw new Error(res.message || "Failed to create user");
      }
    }
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleConfirmDelete = async () => {
    if (!deletingUser) return;
    const res = await deleteAdminUser(deletingUser.id);
    if (res.success) {
      setUsers((prev) => prev.filter((u) => u.id !== deletingUser.id));
      setStats((prev) => ({
        ...prev,
        total_users: Math.max(0, prev.total_users - 1),
        active_users: deletingUser.is_active ? Math.max(0, prev.active_users - 1) : prev.active_users,
        admin_users: deletingUser.is_admin ? Math.max(0, prev.admin_users - 1) : prev.admin_users,
      }));
      setStatusMessage(`User ${deletingUser.email} deleted successfully.`);
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  const handleToggleUserActive = async (user: AdminUser) => {
    const newStatus = !user.is_active;
    const res = await updateAdminUserStatus(user.id, { is_active: newStatus });
    if (res.success) {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, is_active: newStatus } : u))
      );
      setStatusMessage(
        `User ${user.email} set to ${newStatus ? "Active" : "Suspended"}`
      );
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  const handleToggleUserAdmin = async (user: AdminUser) => {
    const newAdmin = !user.is_admin;
    const res = await updateAdminUserStatus(user.id, { is_admin: newAdmin });
    if (res.success) {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, is_admin: newAdmin } : u))
      );
      setStatusMessage(
        `User ${user.email} ${newAdmin ? "granted Admin rights" : "demoted to Customer"}`
      );
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  // --- PACKAGE PLAN HANDLERS ---
  const handleOpenAddPlan = () => {
    setEditingPlan(null);
    setIsPlanModalOpen(true);
  };

  const handleOpenEditPlan = (plan: AdminPlan) => {
    setEditingPlan(plan);
    setIsPlanModalOpen(true);
  };

  const handleSavePlan = async (formData: {
    name: string;
    price: number;
    devices_count: number;
    duration_months: number;
    description: string;
    is_popular: boolean;
    features: string[];
  }) => {
    if (editingPlan) {
      const res = await updateAdminPlan(editingPlan.id, formData);
      if (res.success && res.plan) {
        setPlans((prev) =>
          prev.map((p) => (p.id === res.plan!.id ? { ...p, ...res.plan! } : p))
        );
        setStatusMessage(`Package Plan '${res.plan.name}' updated successfully.`);
      } else {
        throw new Error(res.message || "Failed to update package plan");
      }
    } else {
      const res = await createAdminPlan(formData);
      if (res.success && res.plan) {
        setPlans((prev) => [res.plan!, ...prev]);
        setStatusMessage(`Package Plan '${res.plan.name}' created successfully!`);
      } else {
        throw new Error(res.message || "Failed to create package plan");
      }
    }
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleDeletePlan = async (planId: number, planName: string) => {
    if (confirm(`Are you sure you want to delete the plan "${planName}"?`)) {
      const res = await deleteAdminPlan(planId);
      if (res.success) {
        setPlans((prev) => prev.filter((p) => p.id !== planId));
        setStatusMessage(`Package Plan '${planName}' deleted successfully.`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    }
  };

  const handleAssignSubscription = async (params: {
    user_id: number;
    plan_id: number;
    duration_months: number;
    auto_renew: boolean;
  }) => {
    const res = await assignUserSubscription(params);
    if (res.success && res.subscription) {
      setSubscriptions((prev) => [res.subscription!, ...prev]);
      setStatusMessage(
        `Plan '${res.subscription.plan_name}' successfully assigned to ${res.subscription.user_email}!`
      );
      setTimeout(() => setStatusMessage(null), 4000);
    } else {
      throw new Error(res.message || "Failed to assign subscription");
    }
  };

  // --- COUPON HANDLERS ---
  const handleOpenAddCoupon = () => {
    setEditingCoupon(null);
    setIsCouponModalOpen(true);
  };

  const handleOpenEditCoupon = (coupon: AdminCoupon) => {
    setEditingCoupon(coupon);
    setIsCouponModalOpen(true);
  };

  const handleSaveCoupon = async (formData: {
    code: string;
    discount_type: "percent" | "fixed";
    discount_amount: number;
    label: string;
    is_active: boolean;
    expires_at?: string;
  }) => {
    if (editingCoupon) {
      const res = await updateAdminCoupon(editingCoupon.id, formData);
      if (res.success && res.coupon) {
        setCoupons((prev) =>
          prev.map((c) => (c.id === res.coupon!.id ? { ...c, ...res.coupon! } : c))
        );
        setStatusMessage(`Promo Coupon "${res.coupon.code}" updated successfully.`);
      } else {
        throw new Error(res.message || "Failed to update coupon");
      }
    } else {
      const res = await createAdminCoupon(formData);
      if (res.success && res.coupon) {
        setCoupons((prev) => [res.coupon!, ...prev]);
        setStatusMessage(`Promo Coupon "${res.coupon.code}" created successfully!`);
      } else {
        throw new Error(res.message || "Failed to create coupon");
      }
    }
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleToggleCouponStatus = async (coupon: AdminCoupon) => {
    const newActive = !coupon.is_active;
    const res = await toggleAdminCouponStatus(coupon.id, newActive);
    if (res.success && res.coupon) {
      setCoupons((prev) =>
        prev.map((c) => (c.id === coupon.id ? { ...c, is_active: newActive } : c))
      );
      setStatusMessage(
        `Coupon "${coupon.code}" ${newActive ? "activated" : "deactivated"}`
      );
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  const handleDeleteCoupon = async (couponId: number, code: string) => {
    if (confirm(`Are you sure you want to delete the coupon code "${code}"?`)) {
      const res = await deleteAdminCoupon(couponId);
      if (res.success) {
        setCoupons((prev) => prev.filter((c) => c.id !== couponId));
        setStatusMessage(`Coupon "${code}" deleted successfully.`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    }
  };

  // --- CONTACT MESSAGE HANDLERS ---
  const handleUpdateContactStatus = async (
    msgId: number,
    newStatus: "Unread" | "Read" | "Replied"
  ) => {
    const res = await updateMessageStatus(msgId, newStatus);
    if (res.success && res.message) {
      setContactMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, status: newStatus } : m))
      );
      if (selectedMessage && selectedMessage.id === msgId) {
        setSelectedMessage({ ...selectedMessage, status: newStatus });
      }
      setStatusMessage(`Message #${msgId} status updated to ${newStatus}.`);
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  const handleDeleteContact = async (msgId: number) => {
    if (confirm(`Are you sure you want to delete Message #${msgId}?`)) {
      const res = await deleteContactMessage(msgId);
      if (res.success) {
        setContactMessages((prev) => prev.filter((m) => m.id !== msgId));
        if (selectedMessage?.id === msgId) setSelectedMessage(null);
        setStatusMessage(`Contact Message #${msgId} deleted.`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    }
  };

  // --- BLOG HANDLERS ---
  const handleOpenAddBlog = () => {
    setEditingBlogPost(null);
    setIsBlogModalOpen(true);
  };

  const handleOpenEditBlog = (post: BlogPost) => {
    setEditingBlogPost(post);
    setIsBlogModalOpen(true);
  };

  const handleSaveBlogPost = async (formData: {
    title: string;
    slug?: string;
    author: string;
    category: string;
    image: string;
    excerpt: string;
    content: string;
    is_published: boolean;
  }) => {
    if (editingBlogPost) {
      const res = await updateBlogPost(editingBlogPost.id, formData);
      if (res.success && res.post) {
        setBlogPosts((prev) =>
          prev.map((p) => (p.id === res.post!.id ? { ...p, ...res.post! } : p))
        );
        setStatusMessage(`Blog Article '${res.post.title}' updated successfully.`);
      } else {
        throw new Error(res.detail || "Failed to update blog post");
      }
    } else {
      const res = await createBlogPost(formData);
      if (res.success && res.post) {
        setBlogPosts((prev) => [res.post!, ...prev]);
        setStatusMessage(`Blog Article '${res.post.title}' created and published!`);
      } else {
        throw new Error(res.detail || "Failed to create blog post");
      }
    }
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleToggleBlogPublished = async (post: BlogPost) => {
    const newPublished = !post.is_published;
    const res = await toggleBlogPostStatus(post.id, newPublished);
    if (res.success && res.post) {
      setBlogPosts((prev) =>
        prev.map((p) => (p.id === post.id ? { ...p, is_published: newPublished } : p))
      );
      setStatusMessage(
        `Article "${post.title}" ${newPublished ? "Published" : "Unpublished (Draft)"}`
      );
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  const handleDeleteBlogPost = async (postId: number, title: string) => {
    if (confirm(`Are you sure you want to delete the blog post "${title}"?`)) {
      const res = await deleteBlogPost(postId);
      if (res.success) {
        setBlogPosts((prev) => prev.filter((p) => p.id !== postId));
        setStatusMessage(`Blog Article "${title}" deleted.`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    }
  };

  // --- FAQ HANDLERS ---
  const handleOpenAddFaq = () => {
    setEditingFaq(null);
    setIsFaqModalOpen(true);
  };

  const handleOpenEditFaq = (faq: FaqItem) => {
    setEditingFaq(faq);
    setIsFaqModalOpen(true);
  };

  const handleSaveFaq = async (formData: {
    question: string;
    answer: string;
    category: string;
    is_active: boolean;
  }) => {
    if (editingFaq) {
      const res = await updateFaq(editingFaq.id, formData);
      if (res.success && res.faq) {
        setFaqs((prev) =>
          prev.map((f) => (f.id === res.faq!.id ? { ...f, ...res.faq! } : f))
        );
        setStatusMessage(`FAQ Question updated successfully.`);
      } else {
        throw new Error(res.detail || "Failed to update FAQ");
      }
    } else {
      const res = await createFaq(formData);
      if (res.success && res.faq) {
        setFaqs((prev) => [...prev, res.faq!]);
        setStatusMessage(`New FAQ Question created successfully!`);
      } else {
        throw new Error(res.detail || "Failed to create FAQ");
      }
    }
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleToggleFaqActive = async (faq: FaqItem) => {
    const newActive = !faq.is_active;
    const res = await toggleFaqStatus(faq.id, newActive);
    if (res.success && res.faq) {
      setFaqs((prev) =>
        prev.map((f) => (f.id === faq.id ? { ...f, is_active: newActive } : f))
      );
      setStatusMessage(
        `FAQ Question set to ${newActive ? "Visible" : "Hidden"}`
      );
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  const handleDeleteFaq = async (faqId: number, question: string) => {
    if (confirm(`Are you sure you want to delete this FAQ question?\n"${question}"`)) {
      const res = await deleteFaq(faqId);
      if (res.success) {
        setFaqs((prev) => prev.filter((f) => f.id !== faqId));
        setStatusMessage(`FAQ Item deleted successfully.`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    }
  };

  // --- APP RELEASE HANDLERS ---
  const handleOpenAddApp = () => {
    setEditingAppRelease(null);
    setIsAppModalOpen(true);
  };

  const handleOpenEditApp = (app: AppRelease) => {
    setEditingAppRelease(app);
    setIsAppModalOpen(true);
  };

  const handleSaveAppRelease = async (formData: {
    platform: string;
    version: string;
    download_url: string;
    downloader_code?: string;
    file_size?: string;
    notes?: string;
    is_active: boolean;
  }) => {
    if (editingAppRelease) {
      const res = await updateAppRelease(editingAppRelease.id, formData);
      if (res.success && res.app) {
        setAppReleases((prev) =>
          prev.map((a) => (a.id === res.app!.id ? { ...a, ...res.app! } : a))
        );
        setStatusMessage(`App Release '${res.app.platform}' updated successfully.`);
      } else {
        throw new Error(res.detail || "Failed to update app release");
      }
    } else {
      const res = await createAppRelease(formData);
      if (res.success && res.app) {
        setAppReleases((prev) => [...prev, res.app!]);
        setStatusMessage(`App Release '${res.app.platform}' created successfully!`);
      } else {
        throw new Error(res.detail || "Failed to create app release");
      }
    }
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleToggleAppActive = async (app: AppRelease) => {
    const newActive = !app.is_active;
    const res = await toggleAppReleaseStatus(app.id, newActive);
    if (res.success && res.app) {
      setAppReleases((prev) =>
        prev.map((a) => (a.id === app.id ? { ...a, is_active: newActive } : a))
      );
      setStatusMessage(
        `App Release '${app.platform}' set to ${newActive ? "Active" : "Maintenance"}`
      );
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  const handleDeleteAppRelease = async (appId: number, platform: string) => {
    if (confirm(`Are you sure you want to delete app release for "${platform}"?`)) {
      const res = await deleteAppRelease(appId);
      if (res.success) {
        setAppReleases((prev) => prev.filter((a) => a.id !== appId));
        setStatusMessage(`App Release for "${platform}" deleted.`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    }
  };

  // --- SUPPORTED DEVICE HANDLERS ---
  const handleOpenAddDevice = () => {
    setEditingDevice(null);
    setIsDeviceModalOpen(true);
  };

  const handleOpenEditDevice = (device: SupportedDevice) => {
    setEditingDevice(device);
    setIsDeviceModalOpen(true);
  };

  const handleSaveDevice = async (formData: {
    name: string;
    category: string;
    image_url?: string;
    is_tbox?: boolean;
    description?: string;
    is_active: boolean;
  }) => {
    if (editingDevice) {
      const res = await updateSupportedDevice(editingDevice.id, formData);
      if (res.success && res.device) {
        setSupportedDevices((prev) =>
          prev.map((d) => (d.id === res.device!.id ? { ...d, ...res.device! } : d))
        );
        setStatusMessage(`Device '${res.device.name}' updated successfully.`);
      } else {
        throw new Error(res.detail || "Failed to update device");
      }
    } else {
      const res = await createSupportedDevice(formData);
      if (res.success && res.device) {
        setSupportedDevices((prev) => [...prev, res.device!]);
        setStatusMessage(`Device '${res.device.name}' added successfully!`);
      } else {
        throw new Error(res.detail || "Failed to create device");
      }
    }
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleToggleDeviceActive = async (device: SupportedDevice) => {
    const newActive = !device.is_active;
    const res = await toggleDeviceStatus(device.id, newActive);
    if (res.success && res.device) {
      setSupportedDevices((prev) =>
        prev.map((d) => (d.id === device.id ? { ...d, is_active: newActive } : d))
      );
      setStatusMessage(
        `Device '${device.name}' set to ${newActive ? "Visible" : "Hidden"}`
      );
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  const handleDeleteDevice = async (deviceId: number, name: string) => {
    if (confirm(`Are you sure you want to delete supported device "${name}"?`)) {
      const res = await deleteSupportedDevice(deviceId);
      if (res.success) {
        setSupportedDevices((prev) => prev.filter((d) => d.id !== deviceId));
        setStatusMessage(`Device "${name}" deleted.`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    }
  };

  // --- HERO SLIDE HANDLERS ---
  const handleOpenAddHeroSlide = () => {
    setEditingHeroSlide(null);
    setIsHeroSlideModalOpen(true);
  };

  const handleOpenEditHeroSlide = (slide: HeroSlide) => {
    setEditingHeroSlide(slide);
    setIsHeroSlideModalOpen(true);
  };

  const handleSaveHeroSlide = async (formData: {
    badge: string;
    headline: string;
    description: string;
    bg_image: string;
    order_num: number;
    is_active: boolean;
  }) => {
    if (editingHeroSlide) {
      const res = await updateHeroSlide(editingHeroSlide.id, formData);
      if (res.success && res.slide) {
        setHeroSlides((prev) =>
          prev.map((s) => (s.id === res.slide!.id ? { ...s, ...res.slide! } : s))
        );
        setStatusMessage(`Hero Slide #${res.slide.id} updated successfully.`);
      } else {
        throw new Error(res.detail || "Failed to update hero slide");
      }
    } else {
      const res = await createHeroSlide(formData);
      if (res.success && res.slide) {
        setHeroSlides((prev) => [res.slide!, ...prev]);
        setStatusMessage("New Hero Slide created successfully!");
      } else {
        throw new Error(res.detail || "Failed to create hero slide");
      }
    }
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleToggleHeroSlidePublished = async (slide: HeroSlide) => {
    const newActive = !slide.is_active;
    const res = await toggleHeroSlideStatus(slide.id, newActive);
    if (res.success && res.slide) {
      setHeroSlides((prev) =>
        prev.map((s) => (s.id === slide.id ? { ...s, is_active: newActive } : s))
      );
      setStatusMessage(`Hero Slide #${slide.id} set to ${newActive ? "Published" : "Draft"}.`);
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  const handleDeleteHeroSlide = async (slideId: number) => {
    if (confirm(`Are you sure you want to delete Hero Slide #${slideId}?`)) {
      const res = await deleteHeroSlide(slideId);
      if (res.success) {
        setHeroSlides((prev) => prev.filter((s) => s.id !== slideId));
        setStatusMessage(`Hero Slide #${slideId} deleted.`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    }
  };

  // --- MOVIES & SERIES PAGE CONTENT HANDLERS ---
  const handleMoviesFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    fieldKey: keyof MoviesPageContentSettings
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setStatusMessage("Image size exceeds 10MB limit.");
        setTimeout(() => setStatusMessage(null), 3000);
        return;
      }
      setUploadingMoviesField(fieldKey as string);
      const res = await uploadImageFile(file);
      setUploadingMoviesField(null);
      if (res.success && res.url) {
        setMoviesContent((prev) => ({
          ...prev,
          [fieldKey]: res.url,
        }));
        setStatusMessage("Image uploaded successfully!");
        setTimeout(() => setStatusMessage(null), 3000);
      } else {
        setStatusMessage(res.detail || "Failed to upload image file.");
        setTimeout(() => setStatusMessage(null), 3000);
      }
    }
  };

  const handleSaveMoviesContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMoviesContent(true);
    try {
      const res = await updateMoviesPageContent(moviesContent);
      if (res.success && res.content) {
        setMoviesContent(res.content);
        setStatusMessage("Movies & Series page content updated successfully!");
      } else {
        setStatusMessage(res.detail || "Failed to update Movies page content.");
      }
    } catch (err: any) {
      setStatusMessage(err?.message || "An error occurred while saving Movies page content.");
    } finally {
      setSavingMoviesContent(false);
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  // --- TV APP CAROUSEL SLIDE HANDLERS ---
  const handleOpenAddTvSlide = () => {
    setEditingTvSlide(null);
    setIsTvSlideModalOpen(true);
  };

  const handleOpenEditTvSlide = (slide: TvAppSlide) => {
    setEditingTvSlide(slide);
    setIsTvSlideModalOpen(true);
  };

  const handleSaveTvSlide = async (formData: {
    title: string;
    image_url: string;
    target_type?: string;
    target_value?: string;
    order_num: number;
    is_active: boolean;
  }) => {
    if (editingTvSlide) {
      const res = await updateTvAppSlide(editingTvSlide.id, formData);
      if (res.success && res.slide) {
        setTvAppSlides((prev) =>
          prev.map((s) => (s.id === res.slide!.id ? { ...s, ...res.slide! } : s))
        );
        setStatusMessage(`TV App Banner Slide '${res.slide.title}' updated.`);
      } else {
        throw new Error(res.detail || "Failed to update TV app slide");
      }
    } else {
      const res = await createTvAppSlide(formData);
      if (res.success && res.slide) {
        setTvAppSlides((prev) => [res.slide!, ...prev]);
        setStatusMessage(`TV App Banner Slide '${res.slide.title}' created!`);
      } else {
        throw new Error(res.detail || "Failed to create TV app slide");
      }
    }
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleToggleTvSlidePublished = async (slide: TvAppSlide) => {
    const newActive = !slide.is_active;
    const res = await toggleTvAppSlideStatus(slide.id, newActive);
    if (res.success && res.slide) {
      setTvAppSlides((prev) =>
        prev.map((s) => (s.id === slide.id ? { ...s, is_active: newActive } : s))
      );
      setStatusMessage(`TV App Slide '${slide.title}' set to ${newActive ? "Active" : "Disabled"}.`);
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  const handleDeleteTvSlide = async (slideId: number, title: string) => {
    if (confirm(`Are you sure you want to delete TV App Slide "${title}"?`)) {
      const res = await deleteTvAppSlide(slideId);
      if (res.success) {
        setTvAppSlides((prev) => prev.filter((s) => s.id !== slideId));
        setStatusMessage(`TV App Slide "${title}" deleted.`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    }
  };

  // --- TERMS & CONDITIONS HANDLERS ---
  const handleOpenAddTermsClause = () => {
    setEditingTermsClause(null);
    setIsTermsModalOpen(true);
  };

  const handleOpenEditTermsClause = (clause: TermsClause) => {
    setEditingTermsClause(clause);
    setIsTermsModalOpen(true);
  };

  const handleSaveTermsClause = async (formData: {
    section_num: number;
    title: string;
    content: string;
    is_alert: boolean;
    order_num: number;
    is_active: boolean;
  }) => {
    if (editingTermsClause) {
      const res = await updateTermsClause(editingTermsClause.id, formData);
      if (res.success && res.clause) {
        setTermsClauses((prev) =>
          prev.map((c) => (c.id === res.clause!.id ? { ...c, ...res.clause! } : c))
        );
        setStatusMessage(`Terms Clause Section #${res.clause.section_num} updated.`);
      } else {
        throw new Error(res.detail || "Failed to update terms clause");
      }
    } else {
      const res = await createTermsClause(formData);
      if (res.success && res.clause) {
        setTermsClauses((prev) => [...prev, res.clause!]);
        setStatusMessage(`Terms Clause Section #${res.clause.section_num} created!`);
      } else {
        throw new Error(res.detail || "Failed to create terms clause");
      }
    }
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleToggleTermsPublished = async (clause: TermsClause) => {
    const newActive = !clause.is_active;
    const res = await toggleTermsClauseStatus(clause.id, newActive);
    if (res.success && res.clause) {
      setTermsClauses((prev) =>
        prev.map((c) => (c.id === clause.id ? { ...c, is_active: newActive } : c))
      );
      setStatusMessage(`Terms Clause Section #${clause.section_num} set to ${newActive ? "Published" : "Draft"}.`);
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  const handleDeleteTermsClause = async (clauseId: number, title: string) => {
    if (confirm(`Are you sure you want to delete Terms Clause "${title}"?`)) {
      const res = await deleteTermsClause(clauseId);
      if (res.success) {
        setTermsClauses((prev) => prev.filter((c) => c.id !== clauseId));
        setStatusMessage(`Terms Clause "${title}" deleted.`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    }
  };

  // --- PRIVACY POLICY HANDLERS ---
  const handleOpenAddPrivacyClause = () => {
    setEditingPrivacyClause(null);
    setIsPrivacyModalOpen(true);
  };

  const handleOpenEditPrivacyClause = (clause: PrivacyClause) => {
    setEditingPrivacyClause(clause);
    setIsPrivacyModalOpen(true);
  };

  const handleSavePrivacyClause = async (formData: {
    section_num: number;
    title: string;
    content: string;
    order_num: number;
    is_active: boolean;
  }) => {
    if (editingPrivacyClause) {
      const res = await updatePrivacyClause(editingPrivacyClause.id, formData);
      if (res.success && res.clause) {
        setPrivacyClauses((prev) =>
          prev.map((c) => (c.id === res.clause!.id ? { ...c, ...res.clause! } : c))
        );
        setStatusMessage(`Privacy Clause Section #${res.clause.section_num} updated.`);
      } else {
        throw new Error(res.detail || "Failed to update privacy clause");
      }
    } else {
      const res = await createPrivacyClause(formData);
      if (res.success && res.clause) {
        setPrivacyClauses((prev) => [...prev, res.clause!]);
        setStatusMessage(`Privacy Clause Section #${res.clause.section_num} created!`);
      } else {
        throw new Error(res.detail || "Failed to create privacy clause");
      }
    }
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleTogglePrivacyPublished = async (clause: PrivacyClause) => {
    const newActive = !clause.is_active;
    const res = await togglePrivacyClauseStatus(clause.id, newActive);
    if (res.success && res.clause) {
      setPrivacyClauses((prev) =>
        prev.map((c) => (c.id === clause.id ? { ...c, is_active: newActive } : c))
      );
      setStatusMessage(`Privacy Clause Section #${clause.section_num} set to ${newActive ? "Published" : "Draft"}.`);
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  const handleDeletePrivacyClause = async (clauseId: number, title: string) => {
    if (confirm(`Are you sure you want to delete Privacy Clause "${title}"?`)) {
      const res = await deletePrivacyClause(clauseId);
      if (res.success) {
        setPrivacyClauses((prev) => prev.filter((c) => c.id !== clauseId));
        setStatusMessage(`Privacy Clause "${title}" deleted.`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    }
  };

  // --- ABOUT PAGE CONTENT HANDLERS ---
  const handleAboutFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    fieldKey: keyof AboutPageContentSettings
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setStatusMessage("Image size exceeds 10MB limit.");
        setTimeout(() => setStatusMessage(null), 3000);
        return;
      }
      setUploadingAboutField(fieldKey as string);
      const res = await uploadImageFile(file);
      setUploadingAboutField(null);
      if (res.success && res.url) {
        setAboutContent((prev) => ({
          ...prev,
          [fieldKey]: res.url,
        }));
        setStatusMessage(`Image uploaded successfully!`);
        setTimeout(() => setStatusMessage(null), 3000);
      } else {
        setStatusMessage(res.detail || "Failed to upload image file.");
        setTimeout(() => setStatusMessage(null), 3000);
      }
    }
  };

  const handleSaveAboutContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAboutContent(true);
    try {
      const res = await updateAboutPageContent(aboutContent);
      if (res.success && res.content) {
        setAboutContent(res.content);
        setStatusMessage("About Us page content updated successfully!");
      } else {
        setStatusMessage(res.detail || "Failed to update About page content.");
      }
    } catch (err: any) {
      setStatusMessage(err?.message || "An error occurred while saving About page content.");
    } finally {
      setSavingAboutContent(false);
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  // --- CONTACT INFO HANDLERS ---
  const handleSaveContactInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingContactInfo(true);
    try {
      const res = await updateContactInfo(contactInfo);
      if (res.success && res.info) {
        setContactInfo(res.info);
        setStatusMessage("Company Contact Info and Social Media links updated successfully!");
      } else {
        setStatusMessage(res.detail || "Failed to update contact info.");
      }
    } catch (err: any) {
      setStatusMessage(err?.message || "An error occurred while saving contact info.");
    } finally {
      setSavingContactInfo(false);
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  // --- XTREAM SETTINGS HANDLERS ---
  const handleSaveXtreamSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingXtream(true);
    try {
      const res = await updateXtreamSettings(xtreamSettings);
      if (res.success && res.settings) {
        setXtreamSettings(res.settings);
        setStatusMessage("Xtream IPTV Server credentials updated successfully!");
      } else {
        setStatusMessage(res.detail || "Failed to update Xtream server settings.");
      }
    } catch (err: any) {
      setStatusMessage(err?.message || "An error occurred while saving Xtream settings.");
    } finally {
      setSavingXtream(false);
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  const handleResetXtreamSettings = async () => {
    const fetched = await fetchXtreamSettings();
    setXtreamSettings(fetched);
    setStatusMessage("Xtream Server fields reset to last saved state.");
    setTimeout(() => setStatusMessage(null), 3000);
  };

  // Dynamic unique category arrays
  const uniqueBlogCategories = Array.from(
    new Set(blogPosts.map((p) => p.category).filter(Boolean))
  );

  const uniqueFaqCategories = Array.from(
    new Set(faqs.map((f) => f.category).filter(Boolean))
  );

  // Filter users
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.phone && u.phone.includes(searchTerm));

    const matchesRole =
      roleFilter === "admin"
        ? u.is_admin
        : roleFilter === "customer"
        ? !u.is_admin
        : true;

    const matchesStatus =
      statusFilter === "active"
        ? u.is_active
        : statusFilter === "suspended"
        ? !u.is_active
        : true;

    return matchesSearch && matchesRole && matchesStatus;
  });

  // Filter coupons
  const filteredCoupons = coupons.filter(
    (c) =>
      c.code.toLowerCase().includes(couponSearch.toLowerCase()) ||
      c.label.toLowerCase().includes(couponSearch.toLowerCase())
  );

  // Filter contact messages
  const filteredMessages = contactMessages.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(contactSearch.toLowerCase()) ||
      m.email.toLowerCase().includes(contactSearch.toLowerCase()) ||
      m.subject.toLowerCase().includes(contactSearch.toLowerCase()) ||
      m.message.toLowerCase().includes(contactSearch.toLowerCase());

    const matchesStatus =
      contactStatusFilter === "all" ? true : m.status === contactStatusFilter;

    return matchesSearch && matchesStatus;
  });

  // Filter blog posts
  const filteredBlogPosts = blogPosts.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(blogSearch.toLowerCase()) ||
      p.excerpt.toLowerCase().includes(blogSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(blogSearch.toLowerCase());

    const matchesCat =
      blogCategoryFilter === "ALL" ? true : p.category === blogCategoryFilter;

    return matchesSearch && matchesCat;
  });

  // Filter FAQs
  const filteredFaqs = faqs.filter((f) => {
    const matchesSearch =
      f.question.toLowerCase().includes(faqSearch.toLowerCase()) ||
      f.answer.toLowerCase().includes(faqSearch.toLowerCase());

    const matchesCat =
      faqCategoryFilter === "ALL" ? true : f.category === faqCategoryFilter;

    return matchesSearch && matchesCat;
  });

  // Filter App Releases
  const filteredAppReleases = appReleases.filter(
    (a) =>
      a.platform.toLowerCase().includes(appSearch.toLowerCase()) ||
      a.version.toLowerCase().includes(appSearch.toLowerCase()) ||
      (a.downloader_code && a.downloader_code.includes(appSearch))
  );

  // Filter Supported Devices
  const filteredSupportedDevices = supportedDevices.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(deviceSearch.toLowerCase()) ||
      (d.description && d.description.toLowerCase().includes(deviceSearch.toLowerCase()));

    const matchesCat =
      deviceCategoryFilter === "ALL" ? true : d.category === deviceCategoryFilter;

    return matchesSearch && matchesCat;
  });

  const unreadMsgCount = contactMessages.filter((m) => m.status === "Unread").length;
  const isAdmin = currentUser?.is_admin === true;

  return (
    <div className="min-h-screen flex bg-[#f1f5f9] text-slate-800 overflow-hidden">
      {/* Fixed Vertical Left Sidebar */}
      <aside className="w-72 h-screen sticky top-0 bg-white border-r border-slate-200 overflow-y-auto flex-shrink-0 z-30 hidden lg:block p-6">
        <AdminSidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onLogoutClick={() => setIsLogoutModalOpen(true)}
        />
      </aside>

      {/* Right Content Area (Header + Scrollable Main Content) */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        {/* TailAdmin Top Header Bar */}
        <header className="sticky top-0 z-40 flex items-center justify-between px-8 py-4 bg-white border-b border-slate-200 shadow-xs">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#3c50e0] text-white flex items-center justify-center font-black text-base shadow-md">
                M
              </div>
              <div>
                <span className="font-black text-sm text-slate-900 block leading-tight">Multicable BD</span>
                <span className="text-[10px] font-bold text-[#3c50e0] uppercase tracking-wider block">Admin Control Portal</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Notifications */}
            <button
              onClick={() => setActiveTab("contact")}
              className="relative p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
              title="Support Inquiries"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {unreadMsgCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white font-black text-[9px] flex items-center justify-center">
                  {unreadMsgCount}
                </span>
              )}
            </button>

            {/* Admin Profile & Logout */}
            <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
              <div className="text-right hidden md:block">
                <span className="font-extrabold text-xs text-slate-900 block">{currentUser?.name || "System Admin"}</span>
                <span className="text-[10px] text-slate-400 block">{currentUser?.email || "admin@multicablebd.com"}</span>
              </div>
              <button
                onClick={() => setIsLogoutModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-extrabold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <span>🚪 Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 p-6 sm:p-8 lg:p-10 space-y-8 max-w-7xl mx-auto w-full">
          {/* Non-Admin Security Protection Banner */}
          {!isAdmin && (
            <div className="mb-10 rounded-3xl bg-gradient-to-r from-amber-900/90 to-amber-950 p-8 text-white shadow-2xl border border-amber-500/40 relative overflow-hidden">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-amber-400 font-extrabold text-xs uppercase tracking-widest">
                    ⚠️ ADMIN AUTHENTICATION REQUIRED
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-white">
                    Administrator Privileges Required
                  </h3>
                  <p className="text-xs sm:text-sm text-amber-100/90 max-w-2xl leading-relaxed">
                    You are currently viewing this page as a customer ({currentUser?.email || "Not logged in"}). Log in with an administrator email (e.g. admin@multicablebd.com) to access system controls.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/login?redirect=/admin"
                    className="px-5 py-3 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-extrabold text-xs uppercase tracking-wider shadow-xl transition-all whitespace-nowrap cursor-pointer flex items-center gap-2"
                  >
                    <span>🔑 LOG IN AS ADMIN</span>
                  </Link>
                  <button
                    onClick={handleDevModeAdminEnable}
                    className="px-5 py-3 rounded-2xl bg-[#f58220] hover:bg-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-xl transition-all whitespace-nowrap cursor-pointer"
                  >
                    ⚡ DEV ADMIN ROLE
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Row 1: Customers, Orders, and Monthly Target */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Customers Card */}
                <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="mt-4">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Customers</span>
                    <div className="flex items-baseline justify-between mt-1">
                      <span className="text-2xl font-black text-slate-900">{stats.total_users || 3782}</span>
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-extrabold text-xs">
                        ↑ 11.01%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Orders Card */}
                <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    </div>
                  </div>
                  <div className="mt-4">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Orders</span>
                    <div className="flex items-baseline justify-between mt-1">
                      <span className="text-2xl font-black text-slate-900">{stats.total_subscriptions || 5359}</span>
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 font-extrabold text-xs">
                        ↓ 9.05%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Monthly Target Card */}
                <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-black text-slate-900 text-sm">Monthly Target</h3>
                      <p className="text-[11px] text-slate-400">Target you&apos;ve set for each month</p>
                    </div>
                    <button className="text-slate-400 hover:text-slate-600 font-black text-lg">···</button>
                  </div>

                  {/* Gauge / Progress */}
                  <div className="my-4 text-center relative">
                    <div className="inline-flex items-center justify-center relative">
                      <div className="w-36 h-18 rounded-t-full border-8 border-blue-500 border-b-0 flex items-end justify-center pb-1">
                        <span className="text-xl font-black text-slate-900">75.55%</span>
                      </div>
                    </div>
                    <div className="mt-1">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-black text-[10px]">
                        +10%
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      You earn $3287 today, it&apos;s higher than last month. Keep up your good work!
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 text-center">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Target</span>
                      <span className="text-xs font-black text-slate-900">$20K <span className="text-rose-500">↓</span></span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Revenue</span>
                      <span className="text-xs font-black text-slate-900">$70K <span className="text-emerald-500">↑</span></span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Today</span>
                      <span className="text-xs font-black text-slate-900">$30K <span className="text-emerald-500">↑</span></span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: Monthly Sales Bar Chart */}
              <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-black text-slate-900 text-sm">Monthly Sales</h3>
                  <button className="text-slate-400 hover:text-slate-600 font-black text-lg">···</button>
                </div>
                {/* Simulated Bar Chart */}
                <div className="h-48 flex items-end justify-between gap-2 pt-6 px-2 border-b border-slate-100">
                  {[
                    { month: "Jan", val: "40%", pct: "2.3%" },
                    { month: "Feb", val: "55%", pct: "3.1%" },
                    { month: "Mar", val: "48%", pct: "2.7%" },
                    { month: "Apr", val: "75%", pct: "3.9%" },
                    { month: "May", val: "38%", pct: "2.1%" },
                    { month: "Jun", val: "30%", pct: "1.7%" },
                    { month: "Jul", val: "50%", pct: "2.6%" },
                    { month: "Aug", val: "52%", pct: "2.7%" },
                    { month: "Sep", val: "28%", pct: "1.5%" },
                    { month: "Oct", val: "15%", pct: "0.8%" },
                    { month: "Nov", val: "35%", pct: "1.8%" },
                    { month: "Dec", val: "22%", pct: "1.2%" },
                  ].map((bar, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                      <span className="text-[9px] font-extrabold text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">{bar.pct}</span>
                      <div
                        style={{ height: bar.val }}
                        className="w-full max-w-[28px] bg-blue-600 rounded-t-lg transition-all group-hover:bg-blue-700 shadow-sm"
                      />
                      <span className="text-[10px] font-bold text-slate-500 mt-1">{bar.month}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Row 3: Statistics Area Chart */}
              <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-black text-slate-900 text-sm">Statistics</h3>
                    <p className="text-[11px] text-slate-400">Target you&apos;ve set for each month</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="inline-flex p-1 rounded-xl bg-slate-100 text-xs font-bold text-slate-600">
                      <button className="px-3 py-1.5 rounded-lg bg-white text-slate-900 shadow-xs">Overview</button>
                      <button className="px-3 py-1.5 rounded-lg hover:text-slate-900">Sales</button>
                      <button className="px-3 py-1.5 rounded-lg hover:text-slate-900">Revenue</button>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 flex items-center gap-2 bg-white">
                      <span>📅</span>
                      <span>27 Oct to 26 Nov</span>
                    </div>
                  </div>
                </div>

                {/* Simulated Area Chart SVG */}
                <div className="h-64 w-full relative pt-4">
                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[10px] font-bold text-slate-300">
                    <div className="border-b border-slate-100 pb-1">250</div>
                    <div className="border-b border-slate-100 pb-1">200</div>
                    <div className="border-b border-slate-100 pb-1">150</div>
                    <div className="border-b border-slate-100 pb-1">100</div>
                  </div>
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 1000 200" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="statGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3c50e0" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#3c50e0" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 0 120 Q 200 80, 400 130 T 800 60 Q 900 40, 1000 50 L 1000 200 L 0 200 Z"
                      fill="url(#statGradient)"
                    />
                    <path
                      d="M 0 120 Q 200 80, 400 130 T 800 60 Q 900 40, 1000 50"
                      fill="none"
                      stroke="#3c50e0"
                      strokeWidth="3"
                    />
                  </svg>
                </div>
              </div>
            </div>
          )}

              {/* TAB: HERO SLIDES MANAGEMENT */}
              {activeTab === "hero-slides" && (
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                  {/* Header & Add Button */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                    <div>
                      <h2 className="text-xl font-black text-[#101e2e]">Homepage Hero Banner Slider</h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Create, edit, reorder, and toggle visibility of homepage hero slider slides displayed on the website.
                      </p>
                    </div>

                    <button
                      onClick={handleOpenAddHeroSlide}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <span>➕ ADD NEW HERO SLIDE</span>
                    </button>
                  </div>

                  {/* Hero Slides Cards Grid */}
                  {heroSlides.length === 0 ? (
                    <div className="py-16 text-center text-slate-400 font-extrabold text-xs uppercase tracking-wider space-y-3">
                      <div>No hero slides configured.</div>
                      <button
                        onClick={handleOpenAddHeroSlide}
                        className="px-4 py-2 rounded-xl bg-orange-50 text-[#f58220] font-bold text-xs uppercase cursor-pointer"
                      >
                        ➕ Create First Slide
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {heroSlides.map((slide, idx) => (
                        <div
                          key={`hero-slide-${slide.id}-${idx}`}
                          className="rounded-2xl border border-slate-200/80 bg-slate-50 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                        >
                          <div>
                            {/* Slide Image Banner Preview */}
                            <div className="relative aspect-[21/9] w-full bg-slate-200 overflow-hidden">
                              <Image
                                src={slide.bg_image}
                                alt={slide.headline}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent p-4 flex flex-col justify-between text-white">
                                <div className="flex items-center justify-between">
                                  <span className="px-2 py-0.5 rounded bg-[#f58220] text-white font-black text-[9px] uppercase tracking-wider">
                                    {slide.badge}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                                      slide.is_active
                                        ? "bg-emerald-500/80 text-white"
                                        : "bg-slate-700/80 text-slate-300"
                                    }`}
                                  >
                                    {slide.is_active ? "PUBLISHED" : "DRAFT"}
                                  </span>
                                </div>
                                <div>
                                  <h3 className="font-extrabold text-sm sm:text-base leading-tight line-clamp-2">
                                    {slide.headline}
                                  </h3>
                                </div>
                              </div>
                            </div>

                            {/* Details Body */}
                            <div className="p-4 space-y-2">
                              <p className="text-xs text-slate-600 line-clamp-2 font-medium">
                                {slide.description}
                              </p>
                              <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold pt-1">
                                <span>Display Order: <strong className="text-slate-800">#{slide.order_num}</strong></span>
                                <span>ID: <strong className="text-slate-800">#{slide.id}</strong></span>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons Footer */}
                          <div className="p-3 bg-white border-t border-slate-200 flex items-center justify-between gap-2">
                            <button
                              onClick={() => handleToggleHeroSlidePublished(slide)}
                              className={`px-3 py-1.5 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                                slide.is_active
                                  ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                  : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                              }`}
                            >
                              {slide.is_active ? "UNPUBLISH" : "PUBLISH SLIDE"}
                            </button>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleOpenEditHeroSlide(slide)}
                                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1"
                              >
                                ✏️ Edit
                              </button>
                              <button
                                onClick={() => handleDeleteHeroSlide(slide.id)}
                                className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1"
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: ABOUT PAGE CONTENT CMS */}
              {activeTab === "about-page" && (
                <div className="space-y-6">
                  {/* Top Header Card */}
                  <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                      <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-[#f58220] font-black text-[10px] uppercase tracking-wider mb-2">
                          <span className="w-2 h-2 rounded-full bg-[#f58220] animate-pulse" />
                          ABOUT PAGE CONTENT CMS
                        </div>
                        <h2 className="text-xl font-black text-[#101e2e]">About Us Page Management</h2>
                        <p className="text-xs text-slate-500 mt-1">
                          Configure page headlines, stories, photo composition, achievement counters, core values, VOD banner, and subscriber testimonials.
                        </p>
                      </div>

                      <span className="px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-700 font-extrabold text-xs uppercase tracking-wider border border-emerald-200 shrink-0">
                        LIVE DYNAMIC CMS
                      </span>
                    </div>
                  </div>

                  {/* Main Form */}
                  <form
                    onSubmit={handleSaveAboutContent}
                    className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-8"
                  >
                    {/* Section 1: Hero Banner */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                        <span className="w-7 h-7 rounded-lg bg-orange-100 text-[#f58220] flex items-center justify-center font-black text-xs">
                          1
                        </span>
                        <h3 className="text-sm font-black text-[#101e2e] uppercase tracking-wider">
                          Hero Banner Section
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Hero Page Title
                          </label>
                          <input
                            type="text"
                            required
                            value={aboutContent.hero_title || "About Us"}
                            onChange={(e) =>
                              setAboutContent((prev) => ({
                                ...prev,
                                hero_title: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Hero Background Image
                          </label>
                          <div className="flex items-center gap-2 mb-2">
                            <label className="px-3.5 py-2.5 rounded-xl bg-[#0c1826] hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow shrink-0">
                              <span>
                                {uploadingAboutField === "hero_bg_image"
                                  ? "⏳ Uploading..."
                                  : "📁 Upload File"}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleAboutFileUpload(e, "hero_bg_image")}
                                className="hidden"
                              />
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="Image URL or Uploaded File Path"
                              value={aboutContent.hero_bg_image || ""}
                              onChange={(e) =>
                                setAboutContent((prev) => ({
                                  ...prev,
                                  hero_bg_image: e.target.value,
                                }))
                              }
                              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                            />
                          </div>
                          {aboutContent.hero_bg_image && (
                            <div className="relative aspect-[16/7] w-full max-w-xs rounded-xl overflow-hidden border border-slate-300 bg-slate-200 shadow-sm">
                              <Image
                                src={aboutContent.hero_bg_image}
                                alt="Hero Image Preview"
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Section 2: Story Section */}
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                        <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-black text-xs">
                          2
                        </span>
                        <h3 className="text-sm font-black text-[#101e2e] uppercase tracking-wider">
                          Main Story ("We Listen &amp; Work Together")
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Story Badge Tag
                          </label>
                          <input
                            type="text"
                            value={aboutContent.story_badge || "ABOUT US"}
                            onChange={(e) =>
                              setAboutContent((prev) => ({
                                ...prev,
                                story_badge: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Price Tag Label
                          </label>
                          <input
                            type="text"
                            value={aboutContent.story_price_label || "From $39.99 / month"}
                            onChange={(e) =>
                              setAboutContent((prev) => ({
                                ...prev,
                                story_price_label: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Story Headline Title
                          </label>
                          <input
                            type="text"
                            required
                            value={aboutContent.story_title || ""}
                            onChange={(e) =>
                              setAboutContent((prev) => ({
                                ...prev,
                                story_title: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-extrabold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Story Paragraph 1
                          </label>
                          <textarea
                            rows={4}
                            value={aboutContent.story_p1 || ""}
                            onChange={(e) =>
                              setAboutContent((prev) => ({
                                ...prev,
                                story_p1: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Story Paragraph 2
                          </label>
                          <textarea
                            rows={4}
                            value={aboutContent.story_p2 || ""}
                            onChange={(e) =>
                              setAboutContent((prev) => ({
                                ...prev,
                                story_p2: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Composition Photo 1
                          </label>
                          <div className="flex items-center gap-2 mb-2">
                            <label className="px-3.5 py-2.5 rounded-xl bg-[#0c1826] hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow shrink-0">
                              <span>
                                {uploadingAboutField === "story_image_1"
                                  ? "⏳ Uploading..."
                                  : "📁 Upload File"}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleAboutFileUpload(e, "story_image_1")}
                                className="hidden"
                              />
                            </label>
                            <input
                              type="text"
                              placeholder="Image URL or Uploaded File Path"
                              value={aboutContent.story_image_1 || ""}
                              onChange={(e) =>
                                setAboutContent((prev) => ({
                                  ...prev,
                                  story_image_1: e.target.value,
                                }))
                              }
                              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                            />
                          </div>
                          {aboutContent.story_image_1 && (
                            <div className="relative aspect-[3/4] w-28 rounded-xl overflow-hidden border border-slate-300 bg-slate-200 shadow-sm">
                              <Image
                                src={aboutContent.story_image_1}
                                alt="Composition Photo 1 Preview"
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Composition Photo 2
                          </label>
                          <div className="flex items-center gap-2 mb-2">
                            <label className="px-3.5 py-2.5 rounded-xl bg-[#0c1826] hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow shrink-0">
                              <span>
                                {uploadingAboutField === "story_image_2"
                                  ? "⏳ Uploading..."
                                  : "📁 Upload File"}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleAboutFileUpload(e, "story_image_2")}
                                className="hidden"
                              />
                            </label>
                            <input
                              type="text"
                              placeholder="Image URL or Uploaded File Path"
                              value={aboutContent.story_image_2 || ""}
                              onChange={(e) =>
                                setAboutContent((prev) => ({
                                  ...prev,
                                  story_image_2: e.target.value,
                                }))
                              }
                              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                            />
                          </div>
                          {aboutContent.story_image_2 && (
                            <div className="relative aspect-[4/3] w-36 rounded-xl overflow-hidden border border-slate-300 bg-slate-200 shadow-sm">
                              <Image
                                src={aboutContent.story_image_2}
                                alt="Composition Photo 2 Preview"
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Section 3: VOD Banner */}
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                        <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center font-black text-xs">
                          3
                        </span>
                        <h3 className="text-sm font-black text-[#101e2e] uppercase tracking-wider">
                          Video On Demand (VOD) Banner
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            VOD Badge Tag
                          </label>
                          <input
                            type="text"
                            value={aboutContent.vod_badge || "FROM THE LIBRARY"}
                            onChange={(e) =>
                              setAboutContent((prev) => ({
                                ...prev,
                                vod_badge: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            VOD Button CTA Text
                          </label>
                          <input
                            type="text"
                            value={aboutContent.vod_button_text || "Let's get started"}
                            onChange={(e) =>
                              setAboutContent((prev) => ({
                                ...prev,
                                vod_button_text: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            VOD Headline Title
                          </label>
                          <input
                            type="text"
                            value={aboutContent.vod_title || ""}
                            onChange={(e) =>
                              setAboutContent((prev) => ({
                                ...prev,
                                vod_title: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-extrabold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            VOD Background Image
                          </label>
                          <div className="flex items-center gap-2 mb-2">
                            <label className="px-3.5 py-2.5 rounded-xl bg-[#0c1826] hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow shrink-0">
                              <span>
                                {uploadingAboutField === "vod_bg_image"
                                  ? "⏳ Uploading..."
                                  : "📁 Upload File"}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleAboutFileUpload(e, "vod_bg_image")}
                                className="hidden"
                              />
                            </label>
                            <input
                              type="text"
                              placeholder="Image URL or Uploaded File Path"
                              value={aboutContent.vod_bg_image || ""}
                              onChange={(e) =>
                                setAboutContent((prev) => ({
                                  ...prev,
                                  vod_bg_image: e.target.value,
                                }))
                              }
                              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                            />
                          </div>
                          {aboutContent.vod_bg_image && (
                            <div className="relative aspect-[21/9] w-full max-w-sm rounded-xl overflow-hidden border border-slate-300 bg-slate-200 shadow-sm">
                              <Image
                                src={aboutContent.vod_bg_image}
                                alt="VOD Image Preview"
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-200">
                      <button
                        type="submit"
                        disabled={savingAboutContent}
                        className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] hover:from-[#ea580c] hover:to-[#c2410c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {savingAboutContent ? (
                          <>
                            <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>SAVING ABOUT CONTENT...</span>
                          </>
                        ) : (
                          <span>💾 SAVE ABOUT PAGE CONTENT</span>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB: MOVIES & SERIES PAGE CONTENT CMS */}
              {activeTab === "movies-page" && (
                <div className="space-y-6">
                  {/* Top Header Card */}
                  <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                      <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-[#f58220] font-black text-[10px] uppercase tracking-wider mb-2">
                          <span className="w-2 h-2 rounded-full bg-[#f58220] animate-pulse" />
                          MOVIES &amp; SERIES PAGE CMS
                        </div>
                        <h2 className="text-xl font-black text-[#101e2e]">Movies &amp; Series Page Management</h2>
                        <p className="text-xs text-slate-500 mt-1">
                          Configure page headlines, services, facility features, facility photo uploader with price tag, and VOD banner settings.
                        </p>
                      </div>

                      <span className="px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-700 font-extrabold text-xs uppercase tracking-wider border border-emerald-200 shrink-0">
                        LIVE DYNAMIC CMS
                      </span>
                    </div>
                  </div>

                  {/* Main Form */}
                  <form
                    onSubmit={handleSaveMoviesContent}
                    className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-8"
                  >
                    {/* Section 1: Hero Banner */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                        <span className="w-7 h-7 rounded-lg bg-orange-100 text-[#f58220] flex items-center justify-center font-black text-xs">
                          1
                        </span>
                        <h3 className="text-sm font-black text-[#101e2e] uppercase tracking-wider">
                          Hero Banner Section
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Hero Page Title
                          </label>
                          <input
                            type="text"
                            required
                            value={moviesContent.hero_title || "Movies & Series"}
                            onChange={(e) =>
                              setMoviesContent((prev) => ({
                                ...prev,
                                hero_title: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Hero Background Image
                          </label>
                          <div className="flex items-center gap-2 mb-2">
                            <label className="px-3.5 py-2.5 rounded-xl bg-[#0c1826] hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow shrink-0">
                              <span>
                                {uploadingMoviesField === "hero_bg_image"
                                  ? "⏳ Uploading..."
                                  : "📁 Upload File"}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleMoviesFileUpload(e, "hero_bg_image")}
                                className="hidden"
                              />
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="Image URL or Uploaded File Path"
                              value={moviesContent.hero_bg_image || ""}
                              onChange={(e) =>
                                setMoviesContent((prev) => ({
                                  ...prev,
                                  hero_bg_image: e.target.value,
                                }))
                              }
                              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Section 2: Facility Section ("The Best On-Demand Experience") */}
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                        <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-black text-xs">
                          2
                        </span>
                        <h3 className="text-sm font-black text-[#101e2e] uppercase tracking-wider">
                          Facility Section ("The Best On-Demand Experience")
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Facility Badge Tag
                          </label>
                          <input
                            type="text"
                            value={moviesContent.facility_badge || "OUR FACILITY"}
                            onChange={(e) =>
                              setMoviesContent((prev) => ({
                                ...prev,
                                facility_badge: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Price Badge Tag
                          </label>
                          <input
                            type="text"
                            value={moviesContent.facility_price_tag || "$39.99 PER MONTH"}
                            onChange={(e) =>
                              setMoviesContent((prev) => ({
                                ...prev,
                                facility_price_tag: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Facility Headline Title
                          </label>
                          <input
                            type="text"
                            required
                            value={moviesContent.facility_title || ""}
                            onChange={(e) =>
                              setMoviesContent((prev) => ({
                                ...prev,
                                facility_title: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-extrabold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Facility Description
                          </label>
                          <textarea
                            rows={3}
                            value={moviesContent.facility_description || ""}
                            onChange={(e) =>
                              setMoviesContent((prev) => ({
                                ...prev,
                                facility_description: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Facility Photo (Right Column Photo)
                          </label>
                          <div className="flex items-center gap-2 mb-2">
                            <label className="px-3.5 py-2.5 rounded-xl bg-[#0c1826] hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow shrink-0">
                              <span>
                                {uploadingMoviesField === "facility_image"
                                  ? "⏳ Uploading..."
                                  : "📁 Upload File"}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleMoviesFileUpload(e, "facility_image")}
                                className="hidden"
                              />
                            </label>
                            <input
                              type="text"
                              placeholder="Image URL or Uploaded File Path"
                              value={moviesContent.facility_image || ""}
                              onChange={(e) =>
                                setMoviesContent((prev) => ({
                                  ...prev,
                                  facility_image: e.target.value,
                                }))
                              }
                              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                            />
                          </div>
                          {moviesContent.facility_image && (
                            <div className="relative aspect-[4/3] w-48 rounded-2xl overflow-hidden border border-slate-300 bg-slate-200 shadow-sm">
                              <Image
                                src={moviesContent.facility_image}
                                alt="Facility Photo Preview"
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Section 3: VOD Banner */}
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                        <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center font-black text-xs">
                          3
                        </span>
                        <h3 className="text-sm font-black text-[#101e2e] uppercase tracking-wider">
                          Video On Demand (VOD) Banner
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            VOD Badge Tag
                          </label>
                          <input
                            type="text"
                            value={moviesContent.vod_badge || "FROM THE LIBRARY"}
                            onChange={(e) =>
                              setMoviesContent((prev) => ({
                                ...prev,
                                vod_badge: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            VOD Button CTA Text
                          </label>
                          <input
                            type="text"
                            value={moviesContent.vod_button_text || "Let's get started"}
                            onChange={(e) =>
                              setMoviesContent((prev) => ({
                                ...prev,
                                vod_button_text: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            VOD Headline Title
                          </label>
                          <input
                            type="text"
                            value={moviesContent.vod_title || ""}
                            onChange={(e) =>
                              setMoviesContent((prev) => ({
                                ...prev,
                                vod_title: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-extrabold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            VOD Background Image
                          </label>
                          <div className="flex items-center gap-2 mb-2">
                            <label className="px-3.5 py-2.5 rounded-xl bg-[#0c1826] hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow shrink-0">
                              <span>
                                {uploadingMoviesField === "vod_bg_image"
                                  ? "⏳ Uploading..."
                                  : "📁 Upload File"}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleMoviesFileUpload(e, "vod_bg_image")}
                                className="hidden"
                              />
                            </label>
                            <input
                              type="text"
                              placeholder="Image URL or Uploaded File Path"
                              value={moviesContent.vod_bg_image || ""}
                              onChange={(e) =>
                                setMoviesContent((prev) => ({
                                  ...prev,
                                  vod_bg_image: e.target.value,
                                }))
                              }
                              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                            />
                          </div>
                          {moviesContent.vod_bg_image && (
                            <div className="relative aspect-[21/9] w-full max-w-sm rounded-xl overflow-hidden border border-slate-300 bg-slate-200 shadow-sm">
                              <Image
                                src={moviesContent.vod_bg_image}
                                alt="VOD Image Preview"
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-200">
                      <button
                        type="submit"
                        disabled={savingMoviesContent}
                        className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] hover:from-[#ea580c] hover:to-[#c2410c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {savingMoviesContent ? (
                          <>
                            <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>SAVING MOVIES CONTENT...</span>
                          </>
                        ) : (
                          <span>💾 SAVE MOVIES PAGE CONTENT</span>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}
              {activeTab === "users" && (
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                  {/* Header & Controls */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                    <div>
                      <h2 className="text-xl font-black text-[#101e2e]">User Account Management</h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Create, edit, search, and manage system users, permissions, and security statuses.
                      </p>
                    </div>

                    <button
                      onClick={handleOpenAddUser}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <span>➕ ADD NEW USER</span>
                    </button>
                  </div>

                  {/* Filters Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    {/* Search Bar */}
                    <div className="relative flex-1 min-w-[200px]">
                      <input
                        type="text"
                        placeholder="Search by name, email, phone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f58220] font-medium"
                      />
                      <svg
                        className="w-4 h-4 text-slate-400 absolute left-3 top-2.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Role Filter */}
                      <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value as any)}
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#f58220]"
                      >
                        <option value="all">ALL ROLES</option>
                        <option value="admin">ADMINS ONLY</option>
                        <option value="customer">CUSTOMERS ONLY</option>
                      </select>

                      {/* Status Filter */}
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as any)}
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#f58220]"
                      >
                        <option value="all">ALL STATUSES</option>
                        <option value="active">ACTIVE ONLY</option>
                        <option value="suspended">SUSPENDED ONLY</option>
                      </select>
                    </div>
                  </div>

                  {/* Users Table */}
                  {loadingUsers ? (
                    <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                      Loading registered user accounts...
                    </div>
                  ) : filteredUsers.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                      No matching user accounts found.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                            <th className="py-3 px-4">USER DETAILS</th>
                            <th className="py-3 px-4">PHONE</th>
                            <th className="py-3 px-4">ROLE</th>
                            <th className="py-3 px-4">STATUS</th>
                            <th className="py-3 px-4 text-right">ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs font-medium">
                          {filteredUsers.map((u) => (
                            <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                              {/* User Info */}
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-3">
                                  {u.picture ? (
                                    <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-200 relative shrink-0">
                                      <Image src={u.picture} alt={u.name} fill unoptimized className="object-cover" />
                                    </div>
                                  ) : (
                                    <div className="w-9 h-9 rounded-full bg-orange-100 text-[#f58220] flex items-center justify-center font-black text-sm shrink-0">
                                      {u.name ? u.name.charAt(0).toUpperCase() : "U"}
                                    </div>
                                  )}
                                  <div>
                                    <div className="font-extrabold text-slate-900 flex items-center gap-2">
                                      {u.name}
                                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-bold text-[9px] uppercase border border-slate-200">
                                        {u.provider || "email"}
                                      </span>
                                    </div>
                                    <div className="text-[11px] text-slate-400">
                                      {u.email} {u.created_at ? `• Joined ${new Date(u.created_at).toLocaleDateString()}` : ""}
                                    </div>
                                  </div>
                                </div>
                              </td>

                              {/* Phone */}
                              <td className="py-3.5 px-4">
                                <span className="text-slate-600 font-mono text-[11px]">
                                  {u.phone || "—"}
                                </span>
                              </td>

                              {/* Admin/Customer Role */}
                              <td className="py-3.5 px-4">
                                {u.is_admin ? (
                                  <span className="px-2.5 py-1 rounded-full bg-orange-100 text-[#f58220] text-[10px] font-extrabold uppercase tracking-wider border border-orange-200">
                                    ADMINISTRATOR
                                  </span>
                                ) : (
                                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold uppercase tracking-wider">
                                    CUSTOMER
                                  </span>
                                )}
                              </td>

                              {/* Active / Suspended Status */}
                              <td className="py-3.5 px-4">
                                {u.is_active ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold uppercase tracking-wider">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    ACTIVE
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-[10px] font-extrabold uppercase tracking-wider">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                                    SUSPENDED
                                  </span>
                                )}
                              </td>

                              {/* Actions */}
                              <td className="py-3.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  {/* Edit Button */}
                                  <button
                                    onClick={() => handleOpenEditUser(u)}
                                    title="Edit User"
                                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                                  >
                                    ✏️
                                  </button>

                                  {/* Toggle Active Button */}
                                  <button
                                    onClick={() => handleToggleUserActive(u)}
                                    title={u.is_active ? "Suspend User" : "Activate User"}
                                    className={`px-2.5 py-1.5 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                                      u.is_active
                                        ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                        : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                                    }`}
                                  >
                                    {u.is_active ? "SUSPEND" : "ACTIVATE"}
                                  </button>

                                  {/* Toggle Admin Role Button */}
                                  <button
                                    onClick={() => handleToggleUserAdmin(u)}
                                    title={u.is_admin ? "Demote to Customer" : "Grant Admin Rights"}
                                    className={`px-2.5 py-1.5 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                                      u.is_admin
                                        ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                        : "bg-orange-50 text-[#f58220] hover:bg-orange-100 border border-orange-200"
                                    }`}
                                  >
                                    {u.is_admin ? "REVOKE" : "MAKE ADMIN"}
                                  </button>

                                  {/* Delete Button */}
                                  <button
                                    onClick={() => handleOpenDeleteUser(u)}
                                    title="Delete User Account"
                                    className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                                  >
                                    🗑️
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: SUBSCRIPTIONS */}
              {activeTab === "subscriptions" && (
                <div className="space-y-8">
                  {/* Top Header Card */}
                  <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                      <div>
                        <h2 className="text-xl font-black text-[#101e2e]">Package &amp; Subscriptions Management</h2>
                        <p className="text-xs text-slate-500 mt-1">
                          Configure streaming package plans, device allowances, pricing, and assign subscriptions to users.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          onClick={handleOpenAddPlan}
                          className="px-4 py-2.5 rounded-2xl bg-[#0c1826] hover:bg-[#1a293b] text-white font-extrabold text-xs uppercase tracking-wider shadow-md transition-all flex items-center gap-2 cursor-pointer"
                        >
                          <span>➕ ADD NEW PACKAGE PLAN</span>
                        </button>
                        <button
                          onClick={() => setIsAssignModalOpen(true)}
                          className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2 cursor-pointer"
                        >
                          <span>👤 ASSIGN PLAN TO USER</span>
                        </button>
                      </div>
                    </div>

                    {/* Plans Cards Grid */}
                    {plans.length === 0 ? (
                      <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-wider bg-slate-50 rounded-2xl border border-slate-200">
                        No package plans created yet. Click "+ ADD NEW PACKAGE PLAN" above to create one.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                        {plans.map((plan) => (
                          <div
                            key={plan.id}
                            className={`p-6 rounded-3xl border transition-all flex flex-col justify-between space-y-4 relative ${
                              plan.is_popular
                                ? "bg-orange-50/60 border-orange-200 shadow-md"
                                : "bg-slate-50/80 border-slate-200/80"
                            }`}
                          >
                            {plan.is_popular && (
                              <span className="absolute -top-3 right-4 px-2.5 py-0.5 rounded-full bg-[#f58220] text-white text-[9px] font-black uppercase tracking-wider shadow">
                                POPULAR
                              </span>
                            )}

                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-black text-[#f58220] uppercase tracking-wider">
                                  {plan.devices_count} DEVICE{plan.devices_count > 1 ? "S" : ""} PLAN
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">
                                  {plan.active_subscribers || 0} SUBSCRIBERS
                                </span>
                              </div>

                              <h3 className="text-lg font-black text-slate-900">{plan.name}</h3>
                              <div className="text-2xl font-black text-slate-800">
                                ${plan.price.toFixed(2)}{" "}
                                <span className="text-xs font-semibold text-slate-400">/ mo</span>
                              </div>

                              {(plan.trial_days ?? 0) > 0 && (
                                <div className="pt-1">
                                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-extrabold text-[10px] uppercase">
                                    🎁 {plan.trial_days} Days Free Trial
                                  </span>
                                </div>
                              )}

                              <p className="text-xs text-slate-500 leading-relaxed">
                                {plan.description}
                              </p>

                              {plan.features && plan.features.length > 0 && (
                                <div className="pt-2 border-t border-slate-200/60 space-y-1">
                                  {plan.features.map((feat, idx) => (
                                    <div key={idx} className="flex items-center gap-2 text-[11px] font-medium text-slate-600">
                                      <span className="text-emerald-500 font-bold">✓</span>
                                      <span>{feat}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Plan Actions */}
                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200/60">
                              <button
                                onClick={() => handleOpenEditPlan(plan)}
                                className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1"
                              >
                                <span>✏️ Edit Plan</span>
                              </button>
                              <button
                                onClick={() => handleDeletePlan(plan.id, plan.name)}
                                className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs transition-colors cursor-pointer"
                              >
                                🗑️
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Pending Subscription Requests & Transactions Card */}
                  <div className="rounded-3xl bg-white shadow-xl border border-orange-200 p-6 sm:p-8 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-orange-100">
                      <div>
                        <h3 className="text-lg font-black text-[#101e2e]">Pending Subscription Requests & Transactions</h3>
                        <p className="text-xs text-slate-500">Review pending checkout payments, bank deposits, or manual activation requests.</p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 font-extrabold text-xs uppercase">
                        {pendingSubscriptions.length} PENDING
                      </span>
                    </div>

                    {pendingSubscriptions.length === 0 ? (
                      <div className="py-8 text-center text-slate-400 text-xs font-bold uppercase tracking-wider bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        No pending subscription requests waiting for approval.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                              <th className="py-3 px-4">CUSTOMER</th>
                              <th className="py-3 px-4">PACKAGE PLAN</th>
                              <th className="py-3 px-4">REQUESTED DATE</th>
                              <th className="py-3 px-4 text-right">ACTIONS</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-xs font-medium">
                            {pendingSubscriptions.map((sub) => (
                              <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                                <td className="py-3.5 px-4">
                                  <div className="font-extrabold text-slate-900">{sub.user_name}</div>
                                  <div className="text-[11px] text-slate-400">{sub.user_email}</div>
                                </td>

                                <td className="py-3.5 px-4">
                                  <div className="font-extrabold text-[#f58220]">{sub.plan_name}</div>
                                  <div className="text-[10px] text-slate-500 font-semibold">
                                    {sub.devices_count} Device(s) • ${sub.price}
                                  </div>
                                </td>

                                <td className="py-3.5 px-4">
                                  <div className="text-slate-800 font-bold">
                                    {new Date(sub.started_at).toLocaleDateString()}
                                  </div>
                                </td>

                                <td className="py-3.5 px-4 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <button
                                      onClick={() => handleApproveSubscription(sub.id)}
                                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] uppercase tracking-wider shadow-sm transition-all cursor-pointer"
                                    >
                                      ✓ Approve & Generate
                                    </button>
                                    <button
                                      onClick={() => handleRejectSubscription(sub.id)}
                                      className="px-3.5 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 font-extrabold text-[10px] uppercase tracking-wider transition-all cursor-pointer"
                                    >
                                      ✕ Reject
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Active Customer Subscriptions Table Card */}
                  <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                      <div>
                        <h3 className="text-lg font-black text-[#101e2e]">Active User Subscriptions</h3>
                        <p className="text-xs text-slate-500">Live active customer streaming plans, validity, and auto-renewal statuses.</p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 font-extrabold text-xs uppercase">
                        {subscriptions.length} ACTIVE SUBSCRIBERS
                      </span>
                    </div>

                    {subscriptions.length === 0 ? (
                      <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-wider bg-slate-50 rounded-2xl border border-slate-200">
                        No active customer subscriptions assigned yet. Click "ASSIGN PLAN TO USER" above to assign one.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                              <th className="py-3 px-4">SUBSCRIBER</th>
                              <th className="py-3 px-4">PACKAGE PLAN</th>
                              <th className="py-3 px-4">VALIDITY</th>
                              <th className="py-3 px-4">AUTO-RENEW</th>
                              <th className="py-3 px-4 text-right">ACTIONS</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-xs font-medium">
                            {subscriptions.map((sub) => (
                              <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                                <td className="py-3.5 px-4">
                                  <div className="font-extrabold text-slate-900">{sub.user_name}</div>
                                  <div className="text-[11px] text-slate-400">{sub.user_email}</div>
                                </td>

                                <td className="py-3.5 px-4">
                                  <div className="font-extrabold text-[#f58220]">{sub.plan_name}</div>
                                  <div className="text-[10px] text-slate-500 font-semibold">
                                    {sub.devices_count} Device{sub.devices_count > 1 ? "s" : ""} (${sub.price}/mo)
                                  </div>
                                </td>

                                <td className="py-3.5 px-4">
                                  <div className="text-slate-800 font-bold">
                                    Until {new Date(sub.expires_at).toLocaleDateString()}
                                  </div>
                                  <div className="text-[10px] text-slate-400">
                                    Started {new Date(sub.started_at).toLocaleDateString()}
                                  </div>
                                </td>

                                <td className="py-3.5 px-4">
                                  {sub.auto_renew ? (
                                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-extrabold text-[10px] uppercase">
                                      ON
                                    </span>
                                  ) : (
                                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 font-bold text-[10px] uppercase">
                                      OFF
                                    </span>
                                  )}
                                </td>

                                <td className="py-3.5 px-4 text-right">
                                  <button
                                    onClick={() => setIsAssignModalOpen(true)}
                                    className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-extrabold text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                                  >
                                    RENEW / EXTEND
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB: PENDING SUBSCRIPTIONS */}
              {activeTab === "pending-subscriptions" && (
                <div className="space-y-8">
                  <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                      <div>
                        <span className="text-[10px] font-extrabold text-[#f58220] uppercase tracking-widest block mb-0.5">
                          TRANSACTIONS & REQUESTS
                        </span>
                        <h2 className="text-xl font-black text-[#101e2e]">Pending Subscription Requests</h2>
                        <p className="text-xs text-slate-500 mt-1">
                          Review pending checkout payments, bank deposits, or manual subscriber activation requests.
                        </p>
                      </div>

                      <span className="px-4 py-2 rounded-2xl bg-orange-100 text-orange-700 font-black text-xs uppercase tracking-wider">
                        {pendingSubscriptions.length} PENDING
                      </span>
                    </div>

                    {pendingSubscriptions.length === 0 ? (
                      <div className="py-16 text-center text-slate-400 text-xs font-bold uppercase tracking-wider bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        No pending subscription requests waiting for approval.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                              <th className="py-3 px-4">CUSTOMER</th>
                              <th className="py-3 px-4">PACKAGE PLAN</th>
                              <th className="py-3 px-4">REQUESTED DATE</th>
                              <th className="py-3 px-4 text-right">ACTIONS</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-xs font-medium">
                            {pendingSubscriptions.map((sub) => (
                              <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                                <td className="py-3.5 px-4">
                                  <div className="font-extrabold text-slate-900">{sub.user_name}</div>
                                  <div className="text-[11px] text-slate-400">{sub.user_email}</div>
                                </td>

                                <td className="py-3.5 px-4">
                                  <div className="font-extrabold text-[#f58220]">{sub.plan_name}</div>
                                  <div className="text-[10px] text-slate-500 font-semibold">
                                    {sub.devices_count} Device(s) • ${sub.price}
                                  </div>
                                </td>

                                <td className="py-3.5 px-4">
                                  <div className="text-slate-800 font-bold">
                                    {new Date(sub.started_at).toLocaleDateString()}
                                  </div>
                                </td>

                                <td className="py-3.5 px-4 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <button
                                      onClick={() => handleApproveSubscription(sub.id)}
                                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] uppercase tracking-wider shadow-sm transition-all cursor-pointer"
                                    >
                                      ✓ Approve & Generate
                                    </button>
                                    <button
                                      onClick={() => handleRejectSubscription(sub.id)}
                                      className="px-4 py-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 font-extrabold text-[10px] uppercase tracking-wider transition-all cursor-pointer"
                                    >
                                      ✕ Reject
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: PROMO COUPONS */}
              {activeTab === "coupons" && (
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                  {/* Header & Controls */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                    <div>
                      <h2 className="text-xl font-black text-[#101e2e]">Discount Coupon Management</h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Create, edit, toggle active status, and track usage for checkout promo discount codes.
                      </p>
                    </div>

                    <button
                      onClick={handleOpenAddCoupon}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <span>➕ ADD NEW COUPON</span>
                    </button>
                  </div>

                  {/* Search Bar */}
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search promo coupons by code or label..."
                      value={couponSearch}
                      onChange={(e) => setCouponSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f58220] font-medium"
                    />
                    <svg
                      className="w-4 h-4 text-slate-400 absolute left-3 top-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>

                  {/* Coupons Table */}
                  {filteredCoupons.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                      No matching promo coupons found.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                            <th className="py-3 px-4">PROMO CODE</th>
                            <th className="py-3 px-4">DISCOUNT</th>
                            <th className="py-3 px-4">LABEL / DESCRIPTION</th>
                            <th className="py-3 px-4">USAGE</th>
                            <th className="py-3 px-4">STATUS</th>
                            <th className="py-3 px-4 text-right">ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs font-medium">
                          {filteredCoupons.map((c) => (
                            <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                              {/* Code */}
                              <td className="py-3.5 px-4 font-mono font-black text-slate-900 text-sm">
                                <span className="bg-orange-50 text-[#f58220] border border-orange-200 px-2.5 py-1 rounded-lg">
                                  {c.code}
                                </span>
                              </td>

                              {/* Discount Value */}
                              <td className="py-3.5 px-4">
                                <span className="font-extrabold text-[#f58220]">
                                  {c.discount_type === "percent"
                                    ? `${c.discount_amount}% OFF`
                                    : `$${c.discount_amount.toFixed(2)} OFF`}
                                </span>
                              </td>

                              {/* Label */}
                              <td className="py-3.5 px-4 text-slate-600 font-semibold">
                                {c.label}
                              </td>

                              {/* Usage Count */}
                              <td className="py-3.5 px-4">
                                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                                  {c.usage_count} Uses
                                </span>
                              </td>

                              {/* Status */}
                              <td className="py-3.5 px-4">
                                {c.is_active ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    ACTIVE
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-extrabold uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                                    INACTIVE
                                  </span>
                                )}
                              </td>

                              {/* Actions */}
                              <td className="py-3.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => handleOpenEditCoupon(c)}
                                    title="Edit Coupon"
                                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                                  >
                                    ✏️
                                  </button>

                                  <button
                                    onClick={() => handleToggleCouponStatus(c)}
                                    title={c.is_active ? "Deactivate Coupon" : "Activate Coupon"}
                                    className={`px-2.5 py-1.5 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                                      c.is_active
                                        ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                        : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                                    }`}
                                  >
                                    {c.is_active ? "DEACTIVATE" : "ACTIVATE"}
                                  </button>

                                  <button
                                    onClick={() => handleDeleteCoupon(c.id, c.code)}
                                    title="Delete Coupon"
                                    className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                                  >
                                    🗑️
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: CONTACT MESSAGES */}
              {activeTab === "contact" && (
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                  {/* Header & Controls */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                    <div>
                      <h2 className="text-xl font-black text-[#101e2e]">Customer Inquiries &amp; Contact Messages</h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Review, respond to, and manage support inquiries submitted via the customer contact form.
                      </p>
                    </div>

                    <span className="px-3 py-1.5 rounded-xl bg-orange-100 text-[#f58220] font-extrabold text-xs uppercase tracking-wider border border-orange-200 shrink-0">
                      {unreadMsgCount} UNREAD INQUIRIES
                    </span>
                  </div>

                  {/* Filters Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    {/* Search Bar */}
                    <div className="relative flex-1 min-w-[200px]">
                      <input
                        type="text"
                        placeholder="Search by sender, email, subject, or message..."
                        value={contactSearch}
                        onChange={(e) => setContactSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f58220] font-medium"
                      />
                      <svg
                        className="w-4 h-4 text-slate-400 absolute left-3 top-2.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>

                    {/* Status Filter Dropdown */}
                    <select
                      value={contactStatusFilter}
                      onChange={(e) => setContactStatusFilter(e.target.value as any)}
                      className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#f58220]"
                    >
                      <option value="all">ALL STATUSES</option>
                      <option value="Unread">UNREAD</option>
                      <option value="Read">READ</option>
                      <option value="Replied">REPLIED</option>
                    </select>
                  </div>

                  {/* Contact Messages Table */}
                  {filteredMessages.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                      No customer contact messages found.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                            <th className="py-3 px-4">SENDER</th>
                            <th className="py-3 px-4">SUBJECT &amp; PREVIEW</th>
                            <th className="py-3 px-4">DATE</th>
                            <th className="py-3 px-4">STATUS</th>
                            <th className="py-3 px-4 text-right">ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs font-medium">
                          {filteredMessages.map((msg) => (
                            <tr key={msg.id} className="hover:bg-slate-50/80 transition-colors">
                              {/* Sender */}
                              <td className="py-3.5 px-4">
                                <div className="font-extrabold text-slate-900">{msg.name}</div>
                                <div className="text-[11px] text-slate-400">{msg.email}</div>
                                {msg.phone && (
                                  <div className="text-[10px] text-slate-400 font-mono">{msg.phone}</div>
                                )}
                              </td>

                              {/* Subject & Preview */}
                              <td className="py-3.5 px-4 max-w-xs">
                                <div className="font-extrabold text-[#101e2e] truncate">{msg.subject}</div>
                                <div className="text-[11px] text-slate-500 truncate">{msg.message}</div>
                              </td>

                              {/* Date */}
                              <td className="py-3.5 px-4 text-slate-500 text-[11px] whitespace-nowrap">
                                {new Date(msg.created_at).toLocaleDateString()}
                              </td>

                              {/* Status */}
                              <td className="py-3.5 px-4">
                                {msg.status === "Unread" ? (
                                  <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-700 font-extrabold text-[10px] uppercase">
                                    UNREAD
                                  </span>
                                ) : msg.status === "Replied" ? (
                                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-extrabold text-[10px] uppercase">
                                    REPLIED
                                  </span>
                                ) : (
                                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-bold text-[10px] uppercase">
                                    READ
                                  </span>
                                )}
                              </td>

                              {/* Actions */}
                              <td className="py-3.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => {
                                      setSelectedMessage(msg);
                                      setReplyText(
                                        `Hi ${msg.name},\n\nThank you for reaching out to Multicable BD regarding "${msg.subject}".\n\nBest regards,\nSupport Team\nMulticable BD`
                                      );
                                      if (msg.status === "Unread") {
                                        handleUpdateContactStatus(msg.id, "Read");
                                      }
                                    }}
                                    title="View Full Message"
                                    className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[10px] uppercase transition-colors cursor-pointer"
                                  >
                                    👁️ VIEW
                                  </button>

                                  <button
                                    onClick={() => handleUpdateContactStatus(msg.id, "Replied")}
                                    title="Mark as Replied"
                                    className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-[10px] uppercase transition-colors cursor-pointer"
                                  >
                                    💬 REPLIED
                                  </button>

                                  <button
                                    onClick={() => handleDeleteContact(msg.id)}
                                    title="Delete Message"
                                    className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                                  >
                                    🗑️
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 6: BLOG POSTS */}
              {activeTab === "blog" && (
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                  {/* Header & Controls */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                    <div>
                      <h2 className="text-xl font-black text-[#101e2e]">Blog Posts &amp; News Articles</h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Publish, edit, categorize, and manage article posts displayed on the public Blog page.
                      </p>
                    </div>

                    <button
                      onClick={handleOpenAddBlog}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <span>➕ ADD NEW BLOG POST</span>
                    </button>
                  </div>

                  {/* Filters Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    {/* Search Bar */}
                    <div className="relative flex-1 min-w-[200px]">
                      <input
                        type="text"
                        placeholder="Search blog articles by title, excerpt, or category..."
                        value={blogSearch}
                        onChange={(e) => setBlogSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f58220] font-medium"
                      />
                      <svg
                        className="w-4 h-4 text-slate-400 absolute left-3 top-2.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>

                    {/* Dynamic Category Filter Dropdown */}
                    <select
                      value={blogCategoryFilter}
                      onChange={(e) => setBlogCategoryFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#f58220]"
                    >
                      <option value="ALL">ALL CATEGORIES</option>
                      {uniqueBlogCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Blog Posts Table */}
                  {filteredBlogPosts.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                      No matching blog articles found.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                            <th className="py-3 px-4">ARTICLE DETAILS</th>
                            <th className="py-3 px-4">CATEGORY</th>
                            <th className="py-3 px-4">AUTHOR</th>
                            <th className="py-3 px-4">STATUS</th>
                            <th className="py-3 px-4 text-right">ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs font-medium">
                          {filteredBlogPosts.map((post) => (
                            <tr key={post.id} className="hover:bg-slate-50/80 transition-colors">
                              {/* Title & Preview */}
                              <td className="py-3.5 px-4 max-w-xs">
                                <div className="font-extrabold text-slate-900 text-sm hover:text-[#f58220] transition-colors">
                                  <Link href={`/blog/${post.slug}`} target="_blank">
                                    {post.title} 🔗
                                  </Link>
                                </div>
                                <div className="text-[11px] text-slate-400 truncate">{post.excerpt}</div>
                              </td>

                              {/* Category */}
                              <td className="py-3.5 px-4">
                                <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px] uppercase">
                                  {post.category}
                                </span>
                              </td>

                              {/* Author & Date */}
                              <td className="py-3.5 px-4">
                                <div className="font-bold text-slate-800">{post.author}</div>
                                <div className="text-[10px] text-slate-400">{post.published_date}</div>
                              </td>

                              {/* Status */}
                              <td className="py-3.5 px-4">
                                {post.is_published ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    PUBLISHED
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-extrabold uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                                    DRAFT
                                  </span>
                                )}
                              </td>

                              {/* Actions */}
                              <td className="py-3.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => handleOpenEditBlog(post)}
                                    title="Edit Article"
                                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                                  >
                                    ✏️
                                  </button>

                                  <button
                                    onClick={() => handleToggleBlogPublished(post)}
                                    title={post.is_published ? "Unpublish to Draft" : "Publish Article"}
                                    className={`px-2.5 py-1.5 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                                      post.is_published
                                        ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                        : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                                    }`}
                                  >
                                    {post.is_published ? "DRAFT" : "PUBLISH"}
                                  </button>

                                  <button
                                    onClick={() => handleDeleteBlogPost(post.id, post.title)}
                                    title="Delete Article"
                                    className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                                  >
                                    🗑️
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB: CONTACT INFO & SOCIAL MEDIA */}
              {activeTab === "contact-info" && (
                <div className="space-y-6">
                  {/* Top Header Card */}
                  <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                      <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-[#f58220] font-black text-[10px] uppercase tracking-wider mb-2">
                          <span className="w-2 h-2 rounded-full bg-[#f58220] animate-pulse" />
                          COMPANY CONTACT &amp; SOCIALS
                        </div>
                        <h2 className="text-xl font-black text-[#101e2e]">Company Contact Info &amp; Social Media</h2>
                        <p className="text-xs text-slate-500 mt-1">
                          Configure phone numbers (max 2), email addresses (max 2), physical address, and social media URLs displayed across the website.
                        </p>
                      </div>

                      <span className="px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-700 font-extrabold text-xs uppercase tracking-wider border border-emerald-200 shrink-0">
                        LIVE DYNAMIC INTEGRATION
                      </span>
                    </div>
                  </div>

                  {/* Main Form */}
                  <form
                    onSubmit={handleSaveContactInfo}
                    className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-8"
                  >
                    {/* Section 1: Phone Numbers (Max 2) */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                        <span className="w-7 h-7 rounded-lg bg-orange-100 text-[#f58220] flex items-center justify-center font-black text-xs">
                          1
                        </span>
                        <h3 className="text-sm font-black text-[#101e2e] uppercase tracking-wider">
                          Contact Phone Numbers (Max 2)
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Primary Phone Number (Phone 1)
                          </label>
                          <input
                            type="text"
                            placeholder="+1 (929) 739-6602"
                            value={contactInfo.phone_1 || ""}
                            onChange={(e) =>
                              setContactInfo((prev) => ({
                                ...prev,
                                phone_1: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Secondary Phone Number (Phone 2)
                          </label>
                          <input
                            type="text"
                            placeholder="+880 1316-433661"
                            value={contactInfo.phone_2 || ""}
                            onChange={(e) =>
                              setContactInfo((prev) => ({
                                ...prev,
                                phone_2: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 2: Email Addresses (Max 2) */}
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                        <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-black text-xs">
                          2
                        </span>
                        <h3 className="text-sm font-black text-[#101e2e] uppercase tracking-wider">
                          Contact Email Addresses (Max 2)
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Primary Email (Email 1)
                          </label>
                          <input
                            type="email"
                            placeholder="info@multicablebd.com"
                            value={contactInfo.email_1 || ""}
                            onChange={(e) =>
                              setContactInfo((prev) => ({
                                ...prev,
                                email_1: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Support Email (Email 2)
                          </label>
                          <input
                            type="email"
                            placeholder="support@multicablebd.com"
                            value={contactInfo.email_2 || ""}
                            onChange={(e) =>
                              setContactInfo((prev) => ({
                                ...prev,
                                email_2: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 3: Physical Location / Address */}
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                        <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center font-black text-xs">
                          3
                        </span>
                        <h3 className="text-sm font-black text-[#101e2e] uppercase tracking-wider">
                          Location / Physical Address
                        </h3>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                          Company Office Address
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. 1100 Dhaka Division, Bangladesh"
                          value={contactInfo.address || ""}
                          onChange={(e) =>
                            setContactInfo((prev) => ({
                              ...prev,
                              address: e.target.value,
                            }))
                          }
                          className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    {/* Section 4: Social Media Links */}
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                        <span className="w-7 h-7 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center font-black text-xs">
                          4
                        </span>
                        <h3 className="text-sm font-black text-[#101e2e] uppercase tracking-wider">
                          Social Media &amp; Messaging Links
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Facebook */}
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Facebook Page URL
                          </label>
                          <input
                            type="url"
                            placeholder="https://facebook.com/multicablebd"
                            value={contactInfo.facebook_url || ""}
                            onChange={(e) =>
                              setContactInfo((prev) => ({
                                ...prev,
                                facebook_url: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        {/* Twitter / X */}
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Twitter / X Profile URL
                          </label>
                          <input
                            type="url"
                            placeholder="https://twitter.com/multicablebd"
                            value={contactInfo.twitter_url || ""}
                            onChange={(e) =>
                              setContactInfo((prev) => ({
                                ...prev,
                                twitter_url: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        {/* Instagram */}
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Instagram Profile URL
                          </label>
                          <input
                            type="url"
                            placeholder="https://instagram.com/multicablebd"
                            value={contactInfo.instagram_url || ""}
                            onChange={(e) =>
                              setContactInfo((prev) => ({
                                ...prev,
                                instagram_url: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        {/* YouTube */}
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            YouTube Channel URL
                          </label>
                          <input
                            type="url"
                            placeholder="https://youtube.com/@multicablebd"
                            value={contactInfo.youtube_url || ""}
                            onChange={(e) =>
                              setContactInfo((prev) => ({
                                ...prev,
                                youtube_url: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        {/* WhatsApp Number */}
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            WhatsApp Contact Number
                          </label>
                          <input
                            type="text"
                            placeholder="+880 1316-433661"
                            value={contactInfo.whatsapp_number || ""}
                            onChange={(e) =>
                              setContactInfo((prev) => ({
                                ...prev,
                                whatsapp_number: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        {/* Telegram */}
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Telegram Link
                          </label>
                          <input
                            type="url"
                            placeholder="https://t.me/multicablebd"
                            value={contactInfo.telegram_url || ""}
                            onChange={(e) =>
                              setContactInfo((prev) => ({
                                ...prev,
                                telegram_url: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        {/* LinkedIn */}
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            LinkedIn Company Page URL
                          </label>
                          <input
                            type="url"
                            placeholder="https://linkedin.com/company/multicablebd"
                            value={contactInfo.linkedin_url || ""}
                            onChange={(e) =>
                              setContactInfo((prev) => ({
                                ...prev,
                                linkedin_url: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-200">
                      <button
                        type="submit"
                        disabled={savingContactInfo}
                        className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] hover:from-[#ea580c] hover:to-[#c2410c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {savingContactInfo ? (
                          <>
                            <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>SAVING CONTACT DETAILS...</span>
                          </>
                        ) : (
                          <span>💾 SAVE CONTACT DETAILS</span>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB: TERMS & CONDITIONS */}
              {activeTab === "terms" && (
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                  {/* Header & Add Button */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                    <div>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-[#f58220] font-black text-[10px] uppercase tracking-wider mb-2">
                        <span className="w-2 h-2 rounded-full bg-[#f58220] animate-pulse" />
                        LEGAL POLICY MANAGEMENT
                      </div>
                      <h2 className="text-xl font-black text-[#101e2e]">Terms &amp; Conditions Clauses</h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Create, edit, reorder (`order_num`), toggle disclaimer alert boxes (`is_alert`), and manage active status of clauses displayed on the public Terms &amp; Conditions page.
                      </p>
                    </div>

                    <button
                      onClick={handleOpenAddTermsClause}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <span>➕ ADD TERMS CLAUSE</span>
                    </button>
                  </div>

                  {/* Terms Clauses List */}
                  {termsClauses.length === 0 ? (
                    <div className="py-16 text-center text-slate-400 font-extrabold text-xs uppercase tracking-wider space-y-3">
                      <div>No terms clauses configured.</div>
                      <button
                        onClick={handleOpenAddTermsClause}
                        className="px-4 py-2 rounded-xl bg-orange-50 text-[#f58220] font-bold text-xs uppercase cursor-pointer"
                      >
                        ➕ Add First Clause
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {termsClauses.map((c, idx) => (
                        <div
                          key={`terms-clause-${c.id}-${idx}`}
                          className={`p-5 rounded-2xl border transition-all space-y-3 ${
                            c.is_alert
                              ? "bg-amber-50/60 border-amber-200"
                              : "bg-slate-50/80 border-slate-200"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <span className="w-7 h-7 rounded-xl bg-orange-100 text-[#f58220] font-black text-xs flex items-center justify-center shrink-0">
                                #{c.section_num}
                              </span>
                              <h3 className="font-extrabold text-slate-900 text-sm">{c.title}</h3>
                              {c.is_alert && (
                                <span className="px-2 py-0.5 rounded bg-amber-200 text-amber-900 font-black text-[9px] uppercase tracking-wider">
                                  ⚠️ DISCLAIMER ALERT
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                                  c.is_active
                                    ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                                    : "bg-slate-200 text-slate-600"
                                }`}
                              >
                                {c.is_active ? "PUBLISHED" : "DRAFT"}
                              </span>

                              <button
                                onClick={() => handleToggleTermsPublished(c)}
                                className={`px-3 py-1.5 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                                  c.is_active
                                    ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                                    : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                }`}
                              >
                                {c.is_active ? "DRAFT" : "PUBLISH"}
                              </button>

                              <button
                                onClick={() => handleOpenEditTermsClause(c)}
                                className="p-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                                title="Edit Clause"
                              >
                                ✏️
                              </button>

                              <button
                                onClick={() => handleDeleteTermsClause(c.id, c.title)}
                                className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 font-bold text-xs transition-colors cursor-pointer"
                                title="Delete Clause"
                              >
                                🗑️
                              </button>
                            </div>
                          </div>

                          <p className="text-xs text-slate-600 leading-relaxed font-medium">
                            {c.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: PRIVACY POLICY */}
              {activeTab === "privacy" && (
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                  {/* Header & Add Button */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                    <div>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-[#f58220] font-black text-[10px] uppercase tracking-wider mb-2">
                        <span className="w-2 h-2 rounded-full bg-[#f58220] animate-pulse" />
                        LEGAL POLICY MANAGEMENT
                      </div>
                      <h2 className="text-xl font-black text-[#101e2e]">Privacy Policy Clauses</h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Create, edit, reorder (`order_num`), toggle visibility, and manage active status of clauses displayed on the public Privacy Policy page.
                      </p>
                    </div>

                    <button
                      onClick={handleOpenAddPrivacyClause}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <span>➕ ADD PRIVACY CLAUSE</span>
                    </button>
                  </div>

                  {/* Privacy Clauses List */}
                  {privacyClauses.length === 0 ? (
                    <div className="py-16 text-center text-slate-400 font-extrabold text-xs uppercase tracking-wider space-y-3">
                      <div>No privacy clauses configured.</div>
                      <button
                        onClick={handleOpenAddPrivacyClause}
                        className="px-4 py-2 rounded-xl bg-orange-50 text-[#f58220] font-bold text-xs uppercase cursor-pointer"
                      >
                        ➕ Add First Clause
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {privacyClauses.map((c, idx) => (
                        <div
                          key={`privacy-clause-${c.id}-${idx}`}
                          className="p-5 rounded-2xl border border-slate-200 bg-slate-50/80 transition-all space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <span className="w-7 h-7 rounded-xl bg-orange-100 text-[#f58220] font-black text-xs flex items-center justify-center shrink-0">
                                #{c.section_num}
                              </span>
                              <h3 className="font-extrabold text-slate-900 text-sm">{c.title}</h3>
                            </div>

                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                                  c.is_active
                                    ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                                    : "bg-slate-200 text-slate-600"
                                }`}
                              >
                                {c.is_active ? "PUBLISHED" : "DRAFT"}
                              </span>

                              <button
                                onClick={() => handleTogglePrivacyPublished(c)}
                                className={`px-3 py-1.5 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                                  c.is_active
                                    ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                                    : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                }`}
                              >
                                {c.is_active ? "DRAFT" : "PUBLISH"}
                              </button>

                              <button
                                onClick={() => handleOpenEditPrivacyClause(c)}
                                className="p-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                                title="Edit Clause"
                              >
                                ✏️
                              </button>

                              <button
                                onClick={() => handleDeletePrivacyClause(c.id, c.title)}
                                className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 font-bold text-xs transition-colors cursor-pointer"
                                title="Delete Clause"
                              >
                                🗑️
                              </button>
                            </div>
                          </div>

                          <p className="text-xs text-slate-600 leading-relaxed font-medium">
                            {c.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 7: FAQS */}
              {activeTab === "faq" && (
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                  {/* Header & Controls */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                    <div>
                      <h2 className="text-xl font-black text-[#101e2e]">Frequently Asked Questions (FAQ)</h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Create, edit, categorize, and control visibility of questions displayed on the public FAQ page.
                      </p>
                    </div>

                    <button
                      onClick={handleOpenAddFaq}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <span>➕ ADD NEW FAQ</span>
                    </button>
                  </div>

                  {/* Filters Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    {/* Search Bar */}
                    <div className="relative flex-1 min-w-[200px]">
                      <input
                        type="text"
                        placeholder="Search FAQ questions or answers..."
                        value={faqSearch}
                        onChange={(e) => setFaqSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f58220] font-medium"
                      />
                      <svg
                        className="w-4 h-4 text-slate-400 absolute left-3 top-2.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>

                    {/* Dynamic Category Filter Dropdown */}
                    <select
                      value={faqCategoryFilter}
                      onChange={(e) => setFaqCategoryFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#f58220]"
                    >
                      <option value="ALL">ALL CATEGORIES</option>
                      {uniqueFaqCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* FAQs Table */}
                  {filteredFaqs.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                      No matching FAQ questions found.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                            <th className="py-3 px-4">QUESTION &amp; ANSWER PREVIEW</th>
                            <th className="py-3 px-4">CATEGORY</th>
                            <th className="py-3 px-4">STATUS</th>
                            <th className="py-3 px-4 text-right">ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs font-medium">
                          {filteredFaqs.map((faq) => (
                            <tr key={faq.id} className="hover:bg-slate-50/80 transition-colors">
                              {/* Question & Answer */}
                              <td className="py-3.5 px-4 max-w-sm">
                                <div className="font-extrabold text-slate-900 text-xs sm:text-sm">{faq.question}</div>
                                <div className="text-[11px] text-slate-500 truncate mt-0.5">{faq.answer}</div>
                              </td>

                              {/* Category */}
                              <td className="py-3.5 px-4">
                                <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px] uppercase">
                                  {faq.category}
                                </span>
                              </td>

                              {/* Status */}
                              <td className="py-3.5 px-4">
                                {faq.is_active ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    VISIBLE
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-extrabold uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                                    HIDDEN
                                  </span>
                                )}
                              </td>

                              {/* Actions */}
                              <td className="py-3.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => handleOpenEditFaq(faq)}
                                    title="Edit FAQ"
                                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                                  >
                                    ✏️
                                  </button>

                                  <button
                                    onClick={() => handleToggleFaqActive(faq)}
                                    title={faq.is_active ? "Hide FAQ" : "Show FAQ"}
                                    className={`px-2.5 py-1.5 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                                      faq.is_active
                                        ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                        : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                                    }`}
                                  >
                                    {faq.is_active ? "HIDE" : "SHOW"}
                                  </button>

                                  <button
                                    onClick={() => handleDeleteFaq(faq.id, faq.question)}
                                    title="Delete FAQ"
                                    className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                                  >
                                    🗑️
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 8: APP DOWNLOADS */}
              {activeTab === "apps" && (
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                  {/* Header & Controls */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                    <div>
                      <h2 className="text-xl font-black text-[#101e2e]">App Releases &amp; Download Links</h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Configure platform versions, direct APK links, FireStick Downloader codes, and release notes.
                      </p>
                    </div>

                    <button
                      onClick={handleOpenAddApp}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <span>➕ ADD NEW APP RELEASE</span>
                    </button>
                  </div>

                  {/* Search Bar */}
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search app releases by platform, version, or downloader code..."
                      value={appSearch}
                      onChange={(e) => setAppSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f58220] font-medium"
                    />
                    <svg
                      className="w-4 h-4 text-slate-400 absolute left-3 top-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>

                  {/* App Releases Table */}
                  {filteredAppReleases.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                      No matching app releases found.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                            <th className="py-3 px-4">PLATFORM &amp; VERSION</th>
                            <th className="py-3 px-4">DOWNLOADER CODE / LINK</th>
                            <th className="py-3 px-4">DOWNLOADS</th>
                            <th className="py-3 px-4">STATUS</th>
                            <th className="py-3 px-4 text-right">ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs font-medium">
                          {filteredAppReleases.map((a) => (
                            <tr key={a.id} className="hover:bg-slate-50/80 transition-colors">
                              {/* Platform & Version */}
                              <td className="py-3.5 px-4">
                                <div className="font-extrabold text-slate-900 text-xs sm:text-sm">{a.platform}</div>
                                <div className="text-[10px] font-mono text-[#f58220] font-bold">{a.version} ({a.file_size || "APK"})</div>
                              </td>

                              {/* Downloader Code / URL */}
                              <td className="py-3.5 px-4 max-w-xs">
                                {a.downloader_code ? (
                                  <div className="font-mono font-black text-slate-900 text-sm">
                                    Code: <span className="bg-orange-50 text-[#f58220] px-2 py-0.5 rounded border border-orange-200">{a.downloader_code}</span>
                                  </div>
                                ) : (
                                  <div className="text-[11px] text-slate-500 font-mono truncate">{a.download_url}</div>
                                )}
                              </td>

                              {/* Downloads Count */}
                              <td className="py-3.5 px-4">
                                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                                  {a.downloads_count.toLocaleString()} Downloads
                                </span>
                              </td>

                              {/* Status */}
                              <td className="py-3.5 px-4">
                                {a.is_active ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    ACTIVE
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 text-[10px] font-extrabold uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                    MAINTENANCE
                                  </span>
                                )}
                              </td>

                              {/* Actions */}
                              <td className="py-3.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => handleOpenEditApp(a)}
                                    title="Edit App Release"
                                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                                  >
                                    ✏️
                                  </button>

                                  <button
                                    onClick={() => handleToggleAppActive(a)}
                                    title={a.is_active ? "Set Maintenance" : "Set Active"}
                                    className={`px-2.5 py-1.5 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                                      a.is_active
                                        ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                        : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                                    }`}
                                  >
                                    {a.is_active ? "PAUSE" : "ACTIVATE"}
                                  </button>

                                  <button
                                    onClick={() => handleDeleteAppRelease(a.id, a.platform)}
                                    title="Delete App Release"
                                    className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                                  >
                                    🗑️
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 9: SUPPORTED DEVICES */}
              {activeTab === "devices" && (
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                  {/* Header & Controls */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                    <div>
                      <h2 className="text-xl font-black text-[#101e2e]">Supported Streaming Devices</h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Manage supported hardware platforms, device category groups, logos, and descriptions.
                      </p>
                    </div>

                    <button
                      onClick={handleOpenAddDevice}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <span>➕ ADD NEW DEVICE</span>
                    </button>
                  </div>

                  {/* Filters Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    {/* Search Bar */}
                    <div className="relative flex-1 min-w-[200px]">
                      <input
                        type="text"
                        placeholder="Search devices by name or description..."
                        value={deviceSearch}
                        onChange={(e) => setDeviceSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f58220] font-medium"
                      />
                      <svg
                        className="w-4 h-4 text-slate-400 absolute left-3 top-2.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>

                    {/* Category Filter Dropdown */}
                    <select
                      value={deviceCategoryFilter}
                      onChange={(e) => setDeviceCategoryFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#f58220]"
                    >
                      <option value="ALL">ALL CATEGORIES</option>
                      <option value="Smart TV">SMART TV</option>
                      <option value="Streaming Stick">STREAMING STICK</option>
                      <option value="Mobile & Tablet">MOBILE &amp; TABLET</option>
                      <option value="Desktop & Web">DESKTOP &amp; WEB</option>
                    </select>
                  </div>

                  {/* Supported Devices Table */}
                  {filteredSupportedDevices.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                      No matching supported devices found.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                            <th className="py-3 px-4">DEVICE &amp; LOGO</th>
                            <th className="py-3 px-4">CATEGORY</th>
                            <th className="py-3 px-4">COMPATIBILITY NOTE</th>
                            <th className="py-3 px-4">STATUS</th>
                            <th className="py-3 px-4 text-right">ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs font-medium">
                          {filteredSupportedDevices.map((dev) => (
                            <tr key={dev.id} className="hover:bg-slate-50/80 transition-colors">
                              {/* Device Name & Logo */}
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-3">
                                  {dev.is_tbox ? (
                                    <div className="px-2.5 py-1 rounded bg-[#253244] text-white font-black text-[10px] uppercase shrink-0">
                                      <span className="text-[#00a3da]">Multicable</span> TV
                                    </div>
                                  ) : dev.image_url ? (
                                    <div className="w-12 h-8 rounded bg-slate-100 border border-slate-200 p-1 flex items-center justify-center shrink-0">
                                      <Image src={dev.image_url} alt={dev.name} width={40} height={20} unoptimized className="object-contain" />
                                    </div>
                                  ) : (
                                    <div className="w-8 h-8 rounded-full bg-orange-100 text-[#f58220] flex items-center justify-center font-black text-xs shrink-0">
                                      📺
                                    </div>
                                  )}
                                  <div className="font-extrabold text-slate-900 text-xs sm:text-sm">{dev.name}</div>
                                </div>
                              </td>

                              {/* Category */}
                              <td className="py-3.5 px-4">
                                <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px] uppercase">
                                  {dev.category}
                                </span>
                              </td>

                              {/* Description */}
                              <td className="py-3.5 px-4 max-w-xs text-slate-500 text-[11px] truncate">
                                {dev.description || "Fully compatible"}
                              </td>

                              {/* Status */}
                              <td className="py-3.5 px-4">
                                {dev.is_active ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    VISIBLE
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-extrabold uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                                    HIDDEN
                                  </span>
                                )}
                              </td>

                              {/* Actions */}
                              <td className="py-3.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => handleOpenEditDevice(dev)}
                                    title="Edit Device"
                                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                                  >
                                    ✏️
                                  </button>

                                  <button
                                    onClick={() => handleToggleDeviceActive(dev)}
                                    title={dev.is_active ? "Hide Device" : "Show Device"}
                                    className={`px-2.5 py-1.5 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                                      dev.is_active
                                        ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                        : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                                    }`}
                                  >
                                    {dev.is_active ? "HIDE" : "SHOW"}
                                  </button>

                                  <button
                                    onClick={() => handleDeleteDevice(dev.id, dev.name)}
                                    title="Delete Device"
                                    className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                                  >
                                    🗑️
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB: TV APP CAROUSEL SLIDER */}
              {activeTab === "tv-app" && (
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                  {/* Header & Add Button */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                    <div>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-[#f58220] font-black text-[10px] uppercase tracking-wider mb-2">
                        <span className="w-2 h-2 rounded-full bg-[#f58220] animate-pulse" />
                        ANDROID TV APP HOMESCREEN
                      </div>
                      <h2 className="text-xl font-black text-[#101e2e]">Android TV App Carousel Banners</h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Upload banner images, arrange display order (`order_num`), set target links/categories, and manage active status for the Android TV app homepage slider.
                      </p>
                    </div>

                    <button
                      onClick={handleOpenAddTvSlide}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <span>➕ ADD TV APP SLIDE</span>
                    </button>
                  </div>

                  {/* TV App Banners Grid */}
                  {tvAppSlides.length === 0 ? (
                    <div className="py-16 text-center text-slate-400 font-extrabold text-xs uppercase tracking-wider space-y-3">
                      <div>No TV app carousel banners configured.</div>
                      <button
                        onClick={handleOpenAddTvSlide}
                        className="px-4 py-2 rounded-xl bg-orange-50 text-[#f58220] font-bold text-xs uppercase cursor-pointer"
                      >
                        ➕ Upload First Banner Slide
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {tvAppSlides.map((slide, idx) => (
                        <div
                          key={`tv-app-slide-${slide.id}-${idx}`}
                          className="rounded-2xl border border-slate-200/80 bg-slate-50 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                        >
                          <div>
                            {/* Slide Banner Image Preview */}
                            <div className="relative aspect-[16/9] w-full bg-slate-900 overflow-hidden">
                              <Image
                                src={slide.image_url}
                                alt={slide.title}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent p-4 flex flex-col justify-between text-white">
                                <div className="flex items-center justify-between">
                                  <span className="px-2 py-0.5 rounded bg-black/60 backdrop-blur-xs text-orange-400 font-mono font-black text-[10px] border border-orange-500/30">
                                    ORDER #{slide.order_num}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                                      slide.is_active
                                        ? "bg-emerald-500/80 text-white"
                                        : "bg-slate-700/80 text-slate-300"
                                    }`}
                                  >
                                    {slide.is_active ? "ACTIVE" : "DISABLED"}
                                  </span>
                                </div>
                                <div>
                                  <h3 className="font-extrabold text-sm sm:text-base leading-tight truncate">
                                    {slide.title}
                                  </h3>
                                  {slide.target_value && (
                                    <span className="text-[10px] font-mono text-slate-300 block">
                                      Target: {slide.target_type} ({slide.target_value})
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons Footer */}
                          <div className="p-3 bg-white border-t border-slate-200 flex items-center justify-between gap-2">
                            <button
                              onClick={() => handleToggleTvSlidePublished(slide)}
                              className={`px-3 py-1.5 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                                slide.is_active
                                  ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                  : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                              }`}
                            >
                              {slide.is_active ? "DISABLE" : "ENABLE BANNER"}
                            </button>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleOpenEditTvSlide(slide)}
                                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1"
                              >
                                ✏️ Edit
                              </button>
                              <button
                                onClick={() => handleDeleteTvSlide(slide.id, slide.title)}
                                className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1"
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 10: XTREAM IPTV SERVER */}
              {activeTab === "xtream" && (
                <div className="space-y-6">
                  {/* Top Header Card */}
                  <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                      <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-[#f58220] font-black text-[10px] uppercase tracking-wider mb-2">
                          <span className="w-2 h-2 rounded-full bg-[#f58220] animate-pulse" />
                          STREAM SERVER CREDENTIALS
                        </div>
                        <h2 className="text-xl font-black text-[#101e2e]">Xtream Codes IPTV Server Settings</h2>
                        <p className="text-xs text-slate-500 mt-1">
                          Configure live stream server URL, test demo credentials, and real subscriber line logins for client app streaming.
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-700 font-extrabold text-xs uppercase tracking-wider border border-emerald-200 flex items-center gap-1.5 shrink-0">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          ONLINE OPERATIONAL
                        </span>
                      </div>
                    </div>

                    {/* Quick Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          ACTIVE SERVER URL
                        </span>
                        <div className="text-xs font-mono font-extrabold text-[#f58220] truncate">
                          {xtreamSettings.server_url || "Not Configured"}
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          TEST USERNAME
                        </span>
                        <div className="text-xs font-mono font-bold text-slate-800 truncate">
                          {xtreamSettings.test_username || "—"}
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          LAST UPDATED
                        </span>
                        <div className="text-xs font-semibold text-slate-600 truncate">
                          {xtreamSettings.updated_at
                            ? new Date(xtreamSettings.updated_at).toLocaleString()
                            : "Recently"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Main Xtream Form Card */}
                  <form
                    onSubmit={handleSaveXtreamSettings}
                    autoComplete="off"
                    className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-8"
                  >
                    {/* Section 1: Server Base URL */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                        <span className="w-7 h-7 rounded-lg bg-orange-100 text-[#f58220] flex items-center justify-center font-black text-xs">
                          1
                        </span>
                        <h3 className="text-sm font-black text-[#101e2e] uppercase tracking-wider">
                          Stream Server Base URL
                        </h3>
                        <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full uppercase">
                          Optional
                        </span>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                          Server Address
                        </label>
                        <input
                          type="text"
                          name="xtream_server_address"
                          autoComplete="off"
                          value={xtreamSettings.server_url || ""}
                          onChange={(e) =>
                            setXtreamSettings((prev) => ({
                              ...prev,
                              server_url: e.target.value,
                            }))
                          }
                          placeholder="http://stream.multicablebd.com:8080"
                          className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                        />
                        <p className="text-[11px] text-slate-400 mt-1.5">
                          Enter the stream server domain, IP address, or URL.
                        </p>
                      </div>
                    </div>

                    {/* Section 2: Demo / Test Account Credentials */}
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                        <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-black text-xs">
                          2
                        </span>
                        <h3 className="text-sm font-black text-[#101e2e] uppercase tracking-wider">
                          Demo / Test Line Credentials
                        </h3>
                        <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full uppercase">
                          Optional
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Test Username */}
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Test Line Username
                          </label>
                          <input
                            type="text"
                            name="xtream_test_user_field"
                            autoComplete="off"
                            value={xtreamSettings.test_username || ""}
                            onChange={(e) =>
                              setXtreamSettings((prev) => ({
                                ...prev,
                                test_username: e.target.value,
                              }))
                            }
                            placeholder="multicable_demo"
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        {/* Test Password */}
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Test Line Password
                          </label>
                          <div className="relative">
                            <input
                              type={showTestPassword ? "text" : "password"}
                              name="xtream_test_pass_field"
                              autoComplete="new-password"
                              value={xtreamSettings.test_password || ""}
                              onChange={(e) =>
                                setXtreamSettings((prev) => ({
                                  ...prev,
                                  test_password: e.target.value,
                                }))
                              }
                              placeholder="demo_pass123"
                              className="w-full pl-4 pr-12 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                            />
                            <button
                              type="button"
                              onClick={() => setShowTestPassword(!showTestPassword)}
                              className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                            >
                              {showTestPassword ? "🙈 Hide" : "👁️ Show"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Section 3: Production / Real Subscriber Credentials */}
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                        <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center font-black text-xs">
                          3
                        </span>
                        <h3 className="text-sm font-black text-[#101e2e] uppercase tracking-wider">
                          Real / Production Subscriber Credentials
                        </h3>
                        <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full uppercase">
                          Optional
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Real Username */}
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Real Subscriber Username
                          </label>
                          <input
                            type="text"
                            name="xtream_real_user_field"
                            autoComplete="off"
                            value={xtreamSettings.real_username || ""}
                            onChange={(e) =>
                              setXtreamSettings((prev) => ({
                                ...prev,
                                real_username: e.target.value,
                              }))
                            }
                            placeholder="multicable_live_sub"
                            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                          />
                        </div>

                        {/* Real Password */}
                        <div>
                          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                            Real Subscriber Password
                          </label>
                          <div className="relative">
                            <input
                              type={showRealPassword ? "text" : "password"}
                              name="xtream_real_pass_field"
                              autoComplete="new-password"
                              value={xtreamSettings.real_password || ""}
                              onChange={(e) =>
                                setXtreamSettings((prev) => ({
                                  ...prev,
                                  real_password: e.target.value,
                                }))
                              }
                              placeholder="real_xtream_pass987"
                              className="w-full pl-4 pr-12 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white transition-all"
                            />
                            <button
                              type="button"
                              onClick={() => setShowRealPassword(!showRealPassword)}
                              className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                            >
                              {showRealPassword ? "🙈 Hide" : "👁️ Show"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={handleResetXtreamSettings}
                        className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        RESET FIELDS
                      </button>

                      <button
                        type="submit"
                        disabled={savingXtream}
                        className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] hover:from-[#ea580c] hover:to-[#c2410c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {savingXtream ? (
                          <>
                            <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>SAVING...</span>
                          </>
                        ) : (
                          <>
                            <span>💾 SAVE XTREAM SETTINGS</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB 11: SYSTEM SETTINGS */}
              {activeTab === "settings" && (
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                  <div className="pb-4 border-b border-slate-200">
                    <h2 className="text-xl font-black text-[#101e2e]">System Configuration &amp; Health</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Inspect backend integration, database endpoints, SMTP email status, and server logs.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* System Item 1 */}
                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">API ENDPOINT</span>
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      </div>
                      <div className="font-extrabold text-slate-800 text-sm">FastAPI v1 Engine</div>
                      <div className="text-xs text-slate-500 font-mono">http://localhost:8000/api/v1</div>
                    </div>

                    {/* System Item 2 */}
                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">DATABASE ENGINE</span>
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      </div>
                      <div className="font-extrabold text-slate-800 text-sm">PostgreSQL + asyncpg</div>
                      <div className="text-xs text-slate-500 font-mono">multicable_bd_db @ localhost:5432</div>
                    </div>

                    {/* System Item 3 */}
                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">SMTP EMAILER</span>
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      </div>
                      <div className="font-extrabold text-slate-800 text-sm">Gmail SMTP Relay</div>
                      <div className="text-xs text-slate-500 font-mono">smtp.gmail.com : 587</div>
                    </div>

                    {/* System Item 4 */}
                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">SECURITY &amp; CORS</span>
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      </div>
                      <div className="font-extrabold text-slate-800 text-sm">Cross-Origin Protection</div>
                      <div className="text-xs text-slate-500 font-mono">localhost:3000 (Next.js)</div>
                    </div>
                  </div>
                </div>
              )}
        </main>
      </div>

      {/* Hero Slide Create / Edit Modal */}
      <HeroSlideModal
        isOpen={isHeroSlideModalOpen}
        onClose={() => setIsHeroSlideModalOpen(false)}
        onSave={handleSaveHeroSlide}
        slideToEdit={editingHeroSlide}
      />

      {/* User Create / Edit Modal */}
      <UserModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onSave={handleSaveUser}
        userToEdit={editingUser}
      />

      {/* Delete User Confirmation Modal */}
      <DeleteUserModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        userToDelete={deletingUser}
      />

      {/* Plan Create / Edit Modal */}
      <PlanModal
        isOpen={isPlanModalOpen}
        onClose={() => setIsPlanModalOpen(false)}
        onSave={handleSavePlan}
        planToEdit={editingPlan}
      />

      {/* Assign Subscription Plan Modal */}
      <AssignPlanModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        users={users}
        plans={plans}
        onAssign={handleAssignSubscription}
      />

      {/* Coupon Create / Edit Modal */}
      <CouponModal
        isOpen={isCouponModalOpen}
        onClose={() => setIsCouponModalOpen(false)}
        onSave={handleSaveCoupon}
        couponToEdit={editingCoupon}
      />

      {/* Blog Article Create / Edit Modal */}
      <BlogPostModal
        isOpen={isBlogModalOpen}
        onClose={() => setIsBlogModalOpen(false)}
        onSave={handleSaveBlogPost}
        postToEdit={editingBlogPost}
        existingCategories={uniqueBlogCategories}
      />

      {/* FAQ Item Create / Edit Modal */}
      <FaqModal
        isOpen={isFaqModalOpen}
        onClose={() => setIsFaqModalOpen(false)}
        onSave={handleSaveFaq}
        faqToEdit={editingFaq}
        existingCategories={uniqueFaqCategories}
      />

      {/* App Release Create / Edit Modal */}
      <AppReleaseModal
        isOpen={isAppModalOpen}
        onClose={() => setIsAppModalOpen(false)}
        onSave={handleSaveAppRelease}
        appToEdit={editingAppRelease}
      />

      {/* Supported Device Create / Edit Modal */}
      <DeviceModal
        isOpen={isDeviceModalOpen}
        onClose={() => setIsDeviceModalOpen(false)}
        onSave={handleSaveDevice}
        deviceToEdit={editingDevice}
      />

      {/* TV App Carousel Slide Create / Edit Modal */}
      <TvAppSlideModal
        isOpen={isTvSlideModalOpen}
        onClose={() => setIsTvSlideModalOpen(false)}
        onSave={handleSaveTvSlide}
        slideToEdit={editingTvSlide}
      />

      {/* Terms & Conditions Clause Modal */}
      <TermsClauseModal
        isOpen={isTermsModalOpen}
        onClose={() => setIsTermsModalOpen(false)}
        onSave={handleSaveTermsClause}
        clauseToEdit={editingTermsClause}
      />

      {/* Privacy Policy Clause Modal */}
      <PrivacyClauseModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
        onSave={handleSavePrivacyClause}
        clauseToEdit={editingPrivacyClause}
      />

      {/* View Contact Message Detail Modal */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 max-w-lg w-full overflow-hidden text-slate-800 p-6 space-y-5 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-[10px] font-extrabold text-[#f58220] uppercase tracking-widest block">
                  CUSTOMER INQUIRY DETAIL
                </span>
                <h3 className="text-lg font-black text-slate-900">{selectedMessage.subject}</h3>
              </div>
              <button
                onClick={() => setSelectedMessage(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 font-bold text-sm text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Sender Metadata */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold">From:</span>
                <span className="font-extrabold text-slate-900">{selectedMessage.name} ({selectedMessage.email})</span>
              </div>
              {selectedMessage.phone && (
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold">Phone:</span>
                  <span className="font-mono text-slate-800">{selectedMessage.phone}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold">Received:</span>
                <span className="text-slate-600">{new Date(selectedMessage.created_at).toLocaleString()}</span>
              </div>
            </div>

            {/* Message Content */}
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Customer Message</span>
              <div className="p-4 rounded-2xl bg-slate-100/70 border border-slate-200 text-xs font-medium text-slate-800 leading-relaxed max-h-36 overflow-y-auto whitespace-pre-wrap">
                {selectedMessage.message}
              </div>
            </div>

            {/* Admin Reply Composition */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider block">
                Type Reply Message to Customer:
              </label>
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={4}
                placeholder="Type your response or reply message here..."
                className="w-full p-3 rounded-2xl bg-white border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f58220]/50 resize-y shadow-sm"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-2">
                {selectedMessage.email && (
                  <a
                    href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject)}&body=${encodeURIComponent(replyText)}`}
                    className="px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs uppercase tracking-wider shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    📧 Send Email
                  </a>
                )}
                {selectedMessage.phone && (
                  <>
                    <a
                      href={`https://wa.me/${selectedMessage.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(replyText)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs uppercase tracking-wider shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      💬 WhatsApp
                    </a>
                    <a
                      href={`tel:${selectedMessage.phone}`}
                      className="px-4 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-extrabold text-xs uppercase tracking-wider shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      📞 Call
                    </a>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <button
                  onClick={() => handleUpdateContactStatus(selectedMessage.id, "Replied")}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer"
                >
                  ✓ Mark Replied
                </button>
                <button
                  onClick={() => setSelectedMessage(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
      />

      {/* Floating Notification Toast Message at Bottom Right */}
      {statusMessage && (
        <div className="fixed bottom-6 right-6 z-[100] max-w-md w-auto px-5 py-4 rounded-2xl bg-[#0c1826]/95 backdrop-blur-md text-white border-2 border-[#f58220] shadow-2xl flex items-center justify-between gap-4 animate-scale-up">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#f58220]/20 text-[#f58220] flex items-center justify-center font-black text-sm shrink-0 border border-[#f58220]/40">
              ✓
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-[#f58220] uppercase tracking-widest block mb-0.5">
                SYSTEM NOTIFICATION
              </span>
              <span className="font-bold text-xs text-slate-100 leading-snug">
                {statusMessage}
              </span>
            </div>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white font-black text-xs flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
