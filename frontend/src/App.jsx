import React, { useEffect, useState } from "react";
import { api } from "./api/client";
import {
  buildPreviewEmailLocally,
  rankLocallyOffline,
} from "./data/fallbackEngine";
import Header from "./components/Header";
import BackgroundStep from "./components/BackgroundStep";
import PeopleDirectory from "./components/PeopleDirectory";
import PersonDetailDrawer from "./components/PersonDetailDrawer";
import EmailReviewStep from "./components/EmailReviewStep";
import OutreachTracker from "./components/OutreachTracker";

export default function App() {
  const [activeTab, setActiveTab] = useState("background");
  const [profile, setProfile] = useState(null);
  const [hasProfile, setHasProfile] = useState(false);
  const [matches, setMatches] = useState([]);
  const [trackerItems, setTrackerItems] = useState([]);
  const [drawerPerson, setDrawerPerson] = useState(null);
  const [reviewPersonId, setReviewPersonId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadFromBackend = async () => {
    try {
      const [profRes, matchRes, trackRes] = await Promise.all([
        api.getProfile(),
        api.getMatches(),
        api.getTracker(),
      ]);
      setIsOffline(false);
      setProfile(profRes.profile);
      setHasProfile(Boolean(profRes.profile));
      const list = matchRes.matches || [];
      setMatches(list);
      setTrackerItems(trackRes.items || []);
      if (list.length > 0 && !reviewPersonId) {
        setReviewPersonId(list[0].founder_id);
      }
    } catch {
      // Honest read-only offline fallback (no fake send or fake persistence)
      setIsOffline(true);
      const localMatches = rankLocallyOffline(profile || {});
      setMatches(localMatches);
      if (localMatches.length > 0 && !reviewPersonId) {
        setReviewPersonId(localMatches[0].founder_id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFromBackend();
  }, []);

  const selectedReviewPerson =
    matches.find((m) => m.founder_id === reviewPersonId) || matches[0] || null;

  const handleUploadCv = async (file) => {
    if (isOffline) {
      throw new Error("Python backend is offline. Start FastAPI to upload and parse CV files.");
    }
    const res = await api.uploadCv(file);
    showToast(`Parsed ${file.name}`);
    return res;
  };

  const handleLoadDemo = async () => {
    const res = await api.loadDemoProfile();
    setProfile(res.profile);
    setHasProfile(true);
    const matchRes = await api.getMatches();
    const list = matchRes.matches || [];
    setMatches(list);
    if (list.length > 0) setReviewPersonId(list[0].founder_id);
    showToast("Loaded sanitised demo profile");
    return res.profile;
  };

  const handleSaveProfile = async (payload) => {
    setSaving(true);
    try {
      const res = await api.saveProfile(payload);
      setProfile(res.profile);
      setHasProfile(true);
      const matchRes = await api.getMatches();
      const list = matchRes.matches || [];
      setMatches(list);
      if (list.length > 0 && !reviewPersonId) {
        setReviewPersonId(list[0].founder_id);
      }
      showToast("Background saved & matches updated");
      return res.profile;
    } finally {
      setSaving(false);
    }
  };

  const handleAddStartup = async (payload) => {
    await api.addStartupFounder(payload);
    const matchRes = await api.getMatches();
    setMatches(matchRes.matches || []);
    showToast(`Added ${payload.startup_name}`);
    return true;
  };

  const handleImportCsv = async (file) => {
    const res = await api.importStartupsCsv(file);
    const matchRes = await api.getMatches();
    setMatches(matchRes.matches || []);
    showToast(`Imported ${res.imported_count} founder(s)`);
    return res;
  };

  const handleDraftEmail = async (founderId, step, signal) => {
    if (isOffline) {
      const person = matches.find((m) => m.founder_id === founderId) || matches[0];
      return buildPreviewEmailLocally(profile || {}, person, step);
    }
    return api.draftEmail(founderId, step, signal);
  };

  const handleValidateEmail = async (founderId, subject, body, signal) => {
    if (isOffline) return null;
    return api.validateEmail(founderId, subject, body, signal);
  };

  const handleSendTest = async (payload) => {
    if (isOffline) {
      throw new Error("Offline mode: connect the Python backend to save previews or send test emails.");
    }
    const res = await api.sendTestEmail(payload);
    const trackRes = await api.getTracker();
    setTrackerItems(trackRes.items || []);
    showToast(res.smtp_success ? "Test email sent to your inbox" : "Preview saved locally");
    return res;
  };

  const handleUpdateStatus = async (trackId, status) => {
    try {
      await api.updateTrackerStatus(trackId, status);
      setTrackerItems((prev) =>
        prev.map((item) => (item.track_id === trackId ? { ...item, status } : item))
      );
      showToast(`Updated status to ${status}`);
    } catch (err) {
      showToast(err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-stone-500">
        Loading ProofMap...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-stone-900">
      <Header
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        matchCount={matches.length}
        trackerCount={trackerItems.length}
        isOffline={isOffline}
      />

      {isOffline && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs text-amber-900">
          Backend API is unreachable. Showing read-only sample preview — start FastAPI on port 8000 for CV upload, matching, and test dispatch.
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {activeTab === "background" && (
          <BackgroundStep
            key={profile?.profile_id || "empty"}
            profile={profile}
            onUploadCv={handleUploadCv}
            onSaveProfile={handleSaveProfile}
            onLoadDemo={handleLoadDemo}
            onNext={() => setActiveTab("people")}
            saving={saving}
            isOffline={isOffline}
          />
        )}

        {activeTab === "people" && (
          <PeopleDirectory
            matches={matches}
            hasProfile={hasProfile}
            onSelectPerson={(person) => setDrawerPerson(person)}
            onAddStartup={handleAddStartup}
            onImportCsv={handleImportCsv}
            isOffline={isOffline}
          />
        )}

        {activeTab === "review" && (
          <EmailReviewStep
            matches={matches}
            selectedPerson={selectedReviewPerson}
            onSelectPerson={(person) => setReviewPersonId(person.founder_id)}
            candidateEmail={profile?.email || ""}
            onDraftEmail={handleDraftEmail}
            onValidateEmail={handleValidateEmail}
            onSendTest={handleSendTest}
            isOffline={isOffline}
          />
        )}

        {activeTab === "outreach" && (
          <OutreachTracker
            items={trackerItems}
            onUpdateStatus={handleUpdateStatus}
            onOpenReview={(founderId) => {
              setReviewPersonId(founderId);
              setActiveTab("review");
            }}
            onGoToPeople={() => setActiveTab("people")}
            isOffline={isOffline}
          />
        )}
      </main>

      <PersonDetailDrawer
        person={drawerPerson}
        onClose={() => setDrawerPerson(null)}
        onGoToReview={(person) => {
          setReviewPersonId(person.founder_id);
          setDrawerPerson(null);
          setActiveTab("review");
        }}
        onCheckDns={(founderId) => api.getPersonDetail(founderId, true)}
        isOffline={isOffline}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-stone-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
