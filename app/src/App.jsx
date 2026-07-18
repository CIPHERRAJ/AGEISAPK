import React, { useState, useEffect, useRef } from "react";

// Known Dangerous Android Permissions & Descriptions
const dangerousPermissionsInfo = {
    "android.permission.SEND_SMS": "Allows the app to send SMS messages. Malicious apps use this to register you for premium billing services without your consent.",
    "android.permission.RECEIVE_SMS": "Allows the app to receive and intercept SMS messages. Often exploited to hijack bank OTP verification codes.",
    "android.permission.READ_SMS": "Allows the app to read SMS messages stored on your device. Highly critical privacy risk, commonly used to steal OTPs.",
    "android.permission.RECEIVE_MMS": "Allows the app to monitor and process incoming MMS messages.",
    "android.permission.RECEIVE_WAP_PUSH": "Allows the app to monitor and process WAP push messages.",
    "android.permission.READ_PHONE_STATE": "Allows access to cellular network details, phone call status, and unique device IDs (IMEI/IMSI) used for user tracking.",
    "android.permission.READ_PHONE_NUMBERS": "Allows the app to read the device's phone number.",
    "android.permission.CALL_PHONE": "Allows the app to make direct phone calls without user intervention. Can dial premium-rate services.",
    "android.permission.ANSWER_PHONE_CALLS": "Allows the app to answer incoming phone calls.",
    "android.permission.READ_CALL_LOG": "Allows reading the device's call log history containing names, numbers, and dates.",
    "android.permission.WRITE_CALL_LOG": "Allows modifying the call log stored on the device.",
    "android.permission.ADD_VOICEMAIL": "Allows the app to add messages to your voicemail inbox.",
    "android.permission.USE_SIP": "Allows making VoIP calls via SIP protocol.",
    "android.permission.PROCESS_OUTGOING_CALLS": "Allows monitoring, redirecting, or preventing outgoing phone calls.",
    "android.permission.RECORD_AUDIO": "Allows access to the microphone. spyware/trojans abuse this to eavesdrop and record conversations in the background.",
    "android.permission.CAMERA": "Allows taking photos and recording videos. Spyware can take secret snapshots of your surroundings.",
    "android.permission.ACCESS_FINE_LOCATION": "Allows access to high-accuracy GPS coordinates. Tracks your exact physical movements.",
    "android.permission.ACCESS_COARSE_LOCATION": "Allows approximate location access based on cell towers and Wi-Fi networks.",
    "android.permission.ACCESS_BACKGROUND_LOCATION": "Allows the app to track your location at all times, even when not actively running.",
    "android.permission.READ_CONTACTS": "Allows reading your address book. Malware harvests contacts to propagate phishing spam.",
    "android.permission.WRITE_CONTACTS": "Allows editing or deleting contacts in your address book.",
    "android.permission.GET_ACCOUNTS": "Allows access to the list of accounts known by the Contacts Service (e.g. Google Accounts).",
    "android.permission.WRITE_EXTERNAL_STORAGE": "Allows writing to shared storage. Malware can manipulate, encrypt (ransomware), or delete your files.",
    "android.permission.READ_EXTERNAL_STORAGE": "Allows reading files from shared storage. Used to steal personal documents, photos, or database files.",
    "android.permission.ACCESS_MEDIA_LOCATION": "Allows reading location metadata from your photos.",
    "android.permission.READ_CALENDAR": "Allows reading events stored in your calendar. Privacy leakage.",
    "android.permission.WRITE_CALENDAR": "Allows modifying or deleting calendar events.",
    "android.permission.BODY_SENSORS": "Allows reading biometric data from fitness sensors (heart rate, etc.).",
    "android.permission.SYSTEM_ALERT_WINDOW": "Allows drawing overlay windows on top of other apps. Exploited for overlay phishing attacks.",
    "android.permission.RECEIVE_BOOT_COMPLETED": "Allows starting automatically as soon as the phone boots up. Used by persistent malware to run silently.",
    "android.permission.REQUEST_INSTALL_PACKAGES": "Allows launching installs of other packages. Used by droppers to deploy payload malware.",
    "android.permission.WRITE_SETTINGS": "Allows writing or modifying system settings.",
    "android.permission.MOUNT_UNMOUNT_FILESYSTEMS": "Allows mounting and unmounting file systems for removable storage.",
    "android.permission.READ_LOGS": "Allows reading system logs which might contain sensitive diagnostic output from other apps."
};

// Generic standard permissions descriptions
const standardPermissionsInfo = {
    "android.permission.INTERNET": "Allows applications to open network sockets. Standard permission, but necessary for malware to communicate with Command and Control (C2) servers.",
    "android.permission.ACCESS_NETWORK_STATE": "Allows applications to view information about network connections (e.g., whether connected to Wi-Fi/mobile network).",
    "android.permission.ACCESS_WIFI_STATE": "Allows applications to access information about Wi-Fi networks.",
    "android.permission.VIBRATE": "Allows access to the device vibrator.",
    "android.permission.WAKE_LOCK": "Allows using PowerManager WakeLocks to keep processor from sleeping or screen from dimming.",
    "android.permission.FOREGROUND_SERVICE": "Allows the app to run services in the foreground (showing a persistent notification).",
    "android.permission.REORDER_TASKS": "Allows the app to move tasks to the foreground and background."
};

function App() {
    const [status, setStatus] = useState("idle"); // idle, scanning, results
    const [dragActive, setDragActive] = useState(false);
    const [fileName, setFileName] = useState("");
    const [fileSize, setFileSize] = useState(0);
    const [logs, setLogs] = useState([]);
    const [progress, setProgress] = useState(0);
    const [verdict, setVerdict] = useState(null);
    const [filter, setFilter] = useState("all");
    const [parsedPermissions, setParsedPermissions] = useState([]);
    
    const fileInputRef = useRef(null);
    const logContainerRef = useRef(null);

    // Auto-scroll terminal simulator
    useEffect(() => {
        if (logContainerRef.current) {
            logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
        }
    }, [logs]);

    // Handle Drag Events
    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    // Handle Drop Event
    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processFile(e.dataTransfer.files[0]);
        }
    };

    // Handle File Selector
    const handleFileInput = (e) => {
        if (e.target.files && e.target.files[0]) {
            processFile(e.target.files[0]);
        }
    };

    // Open File Dialog
    const triggerFileSelect = () => {
        fileInputRef.current.click();
    };

    // Main file upload and parse processing
    const processFile = (file) => {
        if (!file.name.endsWith(".apk")) {
            alert("Security Error: Invalid file format. AegisAPK only accepts Android binaries (.apk files).");
            return;
        }

        setFileName(file.name);
        setFileSize((file.size / (1024 * 1024)).toFixed(2));
        setStatus("scanning");
        setProgress(5);
        setLogs([`> Mounting binary payload: ${file.name}`]);

        const logLines = [
            `> Binary size: ${(file.size / (1024 * 1024)).toFixed(2)} MB`,
            `> Computing cryptographic checksums...`,
            `> Uploading to static analysis sandbox...`,
            `> Analyzing AndroidManifest.xml structure...`,
            `> Extracting application permission requests...`,
            `> Running inference pipeline against ML classifier...`
        ];

        // Animate progress and simulator terminal logs
        let logIndex = 0;
        const logInterval = setInterval(() => {
            if (logIndex < logLines.length) {
                setLogs(prev => [...prev, logLines[logIndex]]);
                setProgress(prev => Math.min(prev + 15, 95));
                logIndex++;
            } else {
                clearInterval(logInterval);
            }
        }, 600);

        // Upload using FormData
        const formData = new FormData();
        formData.append("file", file);

        // Fetch to local Flask Backend (assumes same port or proxy configured)
        // Vercel deployment would call a relative URL, so "/" works perfectly
        fetch("/analyze", {
            method: "POST",
            body: formData
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`Inference engine reported error (Status ${response.status})`);
            }
            return response.json();
        })
        .then(data => {
            clearInterval(logInterval);
            setProgress(100);
            
            setTimeout(() => {
                setVerdict(data);
                
                // Map permissions metadata
                const mapped = data.permissions.map(perm => {
                    const isDangerous = dangerousPermissionsInfo.hasOwnProperty(perm);
                    let description = "";
                    
                    if (isDangerous) {
                        description = dangerousPermissionsInfo[perm];
                    } else if (standardPermissionsInfo.hasOwnProperty(perm)) {
                        description = standardPermissionsInfo[perm];
                    } else {
                        const shortName = perm.split(".").pop().replace(/_/g, " ");
                        description = `Allows application to access ${shortName.toLowerCase()} features.`;
                    }

                    return {
                        name: perm,
                        isDangerous,
                        description
                    };
                });

                // Sort: dangerous first
                mapped.sort((a, b) => {
                    if (a.isDangerous && !b.isDangerous) return -1;
                    if (!a.isDangerous && b.isDangerous) return 1;
                    return a.name.localeCompare(b.name);
                });

                setParsedPermissions(mapped);
                setStatus("results");
            }, 800);
        })
        .catch(err => {
            clearInterval(logInterval);
            alert(`Analysis Failed: ${err.message}. Please check if the backend server is running.`);
            setStatus("idle");
        });
    };

    const resetScanner = () => {
        setStatus("idle");
        setVerdict(null);
        setParsedPermissions([]);
        setFileName("");
        setProgress(0);
        setLogs([]);
        setFilter("all");
    };

    // Helper counts
    const dangerousCount = parsedPermissions.filter(p => p.isDangerous).length;
    const normalCount = parsedPermissions.length - dangerousCount;

    // Filtered permissions list
    const filteredPermissions = parsedPermissions.filter(p => {
        if (filter === "all") return true;
        if (filter === "dangerous") return p.isDangerous;
        if (filter === "normal") return !p.isDangerous;
        return true;
    });

    // Circular threat meter properties
    const circumference = 251.2;
    let threatValue = 0;
    
    if (verdict) {
        if (verdict.prediction === "Malware") {
            threatValue = verdict.confidence;
        } else {
            threatValue = Math.max(0, 100 - verdict.confidence);
        }
    }

    const strokeOffset = circumference - (threatValue / 100) * circumference;

    return (
        <>
            <div className="glow-bg"></div>
            
            {/* Header */}
            <header className="app-header">
                <div className="header-logo">
                    <div className="logo-icon">
                        <i className="fa-solid fa-shield-halved"></i>
                    </div>
                    <div className="logo-text">
                        <h1>AEGIS<span className="accent-text">APK</span></h1>
                        <p className="subtitle">AI-POWERED ANDROID BINARY ANALYSIS</p>
                    </div>
                </div>
                
                <div className="system-status">
                    <span className="status-indicator online"></span>
                    <span className="status-label">ENGINE STATUS: <span className="status-val">ACTIVE</span></span>
                </div>
            </header>

            {/* Main Section */}
            <main className="main-container">
                {status === "idle" && (
                    <section id="scanner-section" className="card main-card">
                        <div className="cyber-corners"></div>
                        <div className="card-header">
                            <h2><i className="fa-solid fa-terminal prompt-icon"></i> ANALYZE NEW BINARY</h2>
                            <span className="header-tag">V3.11</span>
                        </div>
                        <div className="card-body">
                            <p className="section-desc">Drop an Android Application Package (APK) to extract requested permissions and run automated machine learning threat classification.</p>
                            
                            <div 
                                id="drop-zone" 
                                className={`upload-zone ${dragActive ? "dragover" : ""}`}
                                onDragEnter={handleDrag}
                                onDragOver={handleDrag}
                                onDragLeave={handleDrag}
                                onDrop={handleDrop}
                                onClick={triggerFileSelect}
                            >
                                <input 
                                    type="file" 
                                    ref={fileInputRef}
                                    onChange={handleFileInput}
                                    accept=".apk" 
                                    className="file-input-hidden"
                                />
                                <div className="upload-content">
                                    <div className="upload-icon-wrapper">
                                        <i className="fa-solid fa-cloud-arrow-up upload-icon"></i>
                                        <div className="sonar-ring"></div>
                                    </div>
                                    <h3>Drag & Drop APK here</h3>
                                    <p className="upload-hint">or <span className="browse-link">browse local files</span></p>
                                    <p className="upload-limits">Maximum file size: 100MB • Valid Android binaries only</p>
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {status === "scanning" && (
                    <section id="scanner-section" className="card main-card">
                        <div className="cyber-corners"></div>
                        <div className="card-header">
                            <h2><i className="fa-solid fa-terminal prompt-icon"></i> SCANNING ANDROID BINARY</h2>
                        </div>
                        <div className="card-body">
                            <div id="loading-zone" className="loading-zone">
                                <div className="scanner-container">
                                    <div className="scanner-laser"></div>
                                    <i className="fa-solid fa-box-open apk-loading-icon"></i>
                                </div>
                                <div className="loading-status">
                                    <h3>Decompiling APK & Extracting Manifest...</h3>
                                    <div className="progress-bar">
                                        <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
                                    </div>
                                    <div className="terminal-feed" ref={logContainerRef}>
                                        {logs.map((log, idx) => (
                                            <div key={idx} className="terminal-line">{log}</div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {status === "results" && verdict && (
                    <section id="results-section" className="results-layout">
                        {/* Left Panel: Verdict & Gauge */}
                        <div className="card verdict-card">
                            <div className="cyber-corners"></div>
                            <div className="card-header">
                                <h2><i className="fa-solid fa-circle-info"></i> ANALYSIS VERDICT</h2>
                            </div>
                            <div className="card-body centered-body">
                                {/* Threat Gauge */}
                                <div className="threat-gauge-container">
                                    <svg className="gauge-svg" viewBox="0 0 100 100">
                                        <circle className="gauge-bg" cx="50" cy="50" r="40" strokeWidth="6" />
                                        <circle 
                                            id="gauge-fill" 
                                            className="gauge-fill" 
                                            cx="50" 
                                            cy="50" 
                                            r="40" 
                                            strokeWidth="8"
                                            strokeDasharray={circumference}
                                            strokeDashoffset={strokeOffset}
                                            style={{
                                                stroke: verdict.prediction === "Malware" ? "var(--threat-red)" : "var(--safe-green)"
                                            }}
                                        />
                                    </svg>
                                    <div className="gauge-content">
                                        <span 
                                            className="score-value"
                                            style={{
                                                color: verdict.prediction === "Malware" ? "var(--threat-red)" : "var(--safe-green)"
                                            }}
                                        >
                                            {Math.round(threatValue)}%
                                        </span>
                                        <span className="score-label">MALICIOUS</span>
                                    </div>
                                </div>

                                {/* Banner */}
                                <div className={`verdict-banner ${verdict.prediction === "Malware" ? "safety-malicious" : "safety-safe"}`}>
                                    <span>
                                        {verdict.prediction === "Malware" ? (
                                            <i className="fa-solid fa-triangle-exclamation"></i>
                                        ) : (
                                            <i className="fa-solid fa-circle-check"></i>
                                        )}
                                    </span>
                                    <div>
                                        <h3>
                                            {verdict.prediction === "Malware" ? "MALICIOUS PAYLOAD DETECTED" : "SECURE BINARY VERDICT"}
                                        </h3>
                                        <p>
                                            {verdict.prediction === "Malware" 
                                                ? `CRITICAL ALERT: This application exhibited behavioral markers matching known Android malware signatures with ${verdict.confidence}% confidence. Installing is highly discouraged.`
                                                : `Aegis ML evaluated all permissions requested and classified this app as clean. No abnormal high-risk vectors detected.`
                                            }
                                        </p>
                                    </div>
                                </div>

                                {/* Metadata Info */}
                                <div className="analysis-meta">
                                    <div className="meta-row">
                                        <span className="meta-label">File Name:</span>
                                        <span className="meta-value" title={fileName}>{fileName}</span>
                                    </div>
                                    <div className="meta-row">
                                        <span className="meta-label">Detected Permissions:</span>
                                        <span className="meta-value">{verdict.permissions.length}</span>
                                    </div>
                                    <div className="meta-row">
                                        <span className="meta-label">Threat Classification:</span>
                                        <span className={`meta-value ${verdict.prediction === "Malware" ? "text-danger" : "text-success"}`}>
                                            {verdict.prediction === "Malware" ? "Malicious (Threat)" : "Safe / Clean"}
                                        </span>
                                    </div>
                                    <div className="meta-row">
                                        <span className="meta-label">Risk Level:</span>
                                        <span className={`badge ${verdict.prediction === "Malware" ? "badge-high" : "badge-low"}`}>
                                            {verdict.risk_level} Risk
                                        </span>
                                    </div>
                                </div>

                                <button onClick={resetScanner} className="btn btn-secondary btn-block">
                                    <i className="fa-solid fa-rotate-left"></i> Analyze Another File
                                </button>
                            </div>
                        </div>

                        {/* Right Panel: Permissions Integrity */}
                        <div className="card report-card">
                            <div className="cyber-corners"></div>
                            <div className="card-header flex-header">
                                <h2><i className="fa-solid fa-shield-virus"></i> PERMISSION INTEGRITY REPORT</h2>
                                <div className="filter-tabs">
                                    <button 
                                        className={`filter-btn ${filter === "all" ? "active" : ""}`}
                                        onClick={() => setFilter("all")}
                                    >
                                        All ({parsedPermissions.length})
                                    </button>
                                    <button 
                                        className={`filter-btn text-danger ${filter === "dangerous" ? "active" : ""}`}
                                        onClick={() => setFilter("dangerous")}
                                    >
                                        Dangerous ({dangerousCount})
                                    </button>
                                    <button 
                                        className={`filter-btn text-success ${filter === "normal" ? "active" : ""}`}
                                        onClick={() => setFilter("normal")}
                                    >
                                        Normal ({normalCount})
                                    </button>
                                </div>
                            </div>
                            <div className="card-body scrollable-body">
                                {dangerousCount > 0 && (
                                    <div className="threat-callout">
                                        <div className="callout-icon">
                                            <i className="fa-solid fa-triangle-exclamation"></i>
                                        </div>
                                        <div className="callout-content">
                                            <h4>Critical Android Permissions Extracted</h4>
                                            <p>This APK requests permissions that grant access to sensitive user data, system configuration, or outgoing transmissions. Review details below.</p>
                                        </div>
                                    </div>
                                )}

                                <div className="permissions-list">
                                    {filteredPermissions.length === 0 ? (
                                        <div className="empty-state-list">
                                            <p>No permissions found matching this filter.</p>
                                        </div>
                                    ) : (
                                        filteredPermissions.map((p, idx) => (
                                            <div key={idx} className="permission-item">
                                                <div className="permission-info">
                                                    <div className="permission-name">{p.name}</div>
                                                    <div className="permission-desc">{p.description}</div>
                                                </div>
                                                <span className={`permission-badge ${p.isDangerous ? "p-dangerous" : "p-normal"}`}>
                                                    {p.isDangerous ? "Dangerous" : "Normal"}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>
                )}
            </main>

            {/* Footer */}
            <footer className="app-footer">
                <p className="copyright">// AegisAPK Security System. Powered by Random Forest Classifier.</p>
                <p className="serial">SYS-LOC: LOCALHOST // NODE-ID: 0x7E1</p>
            </footer>
        </>
    );
}

export default App;
