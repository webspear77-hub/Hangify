using System;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Diagnostics;
using System.Windows.Forms;
using System.Drawing;
using System.Threading;

namespace OrbitKeeps.Installer
{
    public class SubStream : Stream
    {
        private readonly Stream _base;
        private readonly long _offset;
        private readonly long _length;

        public SubStream(Stream baseStream, long offset)
        {
            _base = baseStream;
            _offset = offset;
            _length = baseStream.Length - offset;
            _base.Seek(_offset, SeekOrigin.Begin);
        }

        public override bool CanRead { get { return true; } }
        public override bool CanSeek { get { return true; } }
        public override bool CanWrite { get { return false; } }
        public override long Length { get { return _length; } }

        public override long Position
        {
            get { return _base.Position - _offset; }
            set { _base.Position = _offset + value; }
        }

        public override void Flush() { _base.Flush(); }
        public override int Read(byte[] buffer, int offset, int count) { return _base.Read(buffer, offset, count); }

        public override long Seek(long offset, SeekOrigin origin)
        {
            if (origin == SeekOrigin.Begin) return _base.Seek(_offset + offset, SeekOrigin.Begin) - _offset;
            if (origin == SeekOrigin.Current) return _base.Seek(offset, SeekOrigin.Current) - _offset;
            if (origin == SeekOrigin.End) return _base.Seek(_offset + _length + offset, SeekOrigin.Begin) - _offset;
            return Position;
        }

        public override void SetLength(long value) { throw new NotSupportedException(); }
        public override void Write(byte[] buffer, int offset, int count) { throw new NotSupportedException(); }
    }

    public class InstallerForm : Form
    {
        private Label lblTitle;
        private Label lblSubTitle;
        private Label lblStatus;
        private Label lblDetail;
        private ProgressBar progressBar;

        public InstallerForm()
        {
            InitializeComponent();
        }

        private void InitializeComponent()
        {
            this.Text = "HANGIFY™ Setup";
            this.Size = new Size(520, 270);
            this.FormBorderStyle = FormBorderStyle.FixedDialog;
            this.MaximizeBox = false;
            this.StartPosition = FormStartPosition.CenterScreen;
            this.BackColor = Color.FromArgb(18, 16, 14);
            this.ForeColor = Color.White;
            this.Font = new Font("Segoe UI", 9F, FontStyle.Regular);

            lblTitle = new Label();
            lblTitle.Text = "HANGIFY™";
            lblTitle.Font = new Font("Segoe UI", 16F, FontStyle.Bold);
            lblTitle.ForeColor = Color.FromArgb(144, 184, 0); // #90B800
            lblTitle.Location = new Point(28, 22);
            lblTitle.AutoSize = true;
            this.Controls.Add(lblTitle);

            lblSubTitle = new Label();
            lblSubTitle.Text = "Desktop Companion • Version 2.4.0";
            lblSubTitle.Font = new Font("Segoe UI", 9.5F, FontStyle.Regular);
            lblSubTitle.ForeColor = Color.FromArgb(160, 150, 140);
            lblSubTitle.Location = new Point(30, 56);
            lblSubTitle.AutoSize = true;
            this.Controls.Add(lblSubTitle);

            lblStatus = new Label();
            lblStatus.Text = "Preparing installation...";
            lblStatus.Font = new Font("Segoe UI", 9.5F, FontStyle.Regular);
            lblStatus.ForeColor = Color.FromArgb(235, 235, 235);
            lblStatus.Location = new Point(30, 105);
            lblStatus.Size = new Size(440, 22);
            this.Controls.Add(lblStatus);

            progressBar = new ProgressBar();
            progressBar.Location = new Point(30, 132);
            progressBar.Size = new Size(444, 20);
            progressBar.Style = ProgressBarStyle.Continuous;
            this.Controls.Add(progressBar);

            lblDetail = new Label();
            lblDetail.Text = "Installing to %LOCALAPPDATA%\\OrbitKeeps";
            lblDetail.Font = new Font("Segoe UI", 8F, FontStyle.Regular);
            lblDetail.ForeColor = Color.FromArgb(130, 120, 110);
            lblDetail.Location = new Point(30, 162);
            lblDetail.Size = new Size(440, 20);
            this.Controls.Add(lblDetail);

            this.Shown += (s, e) => {
                Thread t = new Thread(DoInstall);
                t.IsBackground = true;
                t.Start();
            };
        }

        private void DoInstall()
        {
            try
            {
                // Step 1: Terminate any running OrbitKeeps process
                UpdateUI(5, "Checking for running instances...", "Stopping existing processes if active");
                try
                {
                    foreach (var p in Process.GetProcessesByName("OrbitKeeps"))
                    {
                        try { p.Kill(); p.WaitForExit(1000); } catch { }
                    }
                }
                catch { }

                // Step 2: Target destination
                string destDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "OrbitKeeps");
                if (!Directory.Exists(destDir))
                {
                    Directory.CreateDirectory(destDir);
                }

                // Step 3: Open self and locate embedded payload
                UpdateUI(10, "Extracting application files...", "Reading installer package");
                string exePath = Assembly.GetExecutingAssembly().Location;

                using (FileStream fs = File.OpenRead(exePath))
                {
                    fs.Seek(-8, SeekOrigin.End);
                    byte[] lenBytes = new byte[8];
                    fs.Read(lenBytes, 0, 8);
                    long stubLength = BitConverter.ToInt64(lenBytes, 0);

                    using (SubStream sub = new SubStream(fs, stubLength))
                    using (ZipArchive archive = new ZipArchive(sub, ZipArchiveMode.Read))
                    {
                        int total = archive.Entries.Count;
                        int current = 0;

                        foreach (var entry in archive.Entries)
                        {
                            current++;
                            string targetPath = Path.Combine(destDir, entry.FullName.Replace('/', '\\'));

                            if (string.IsNullOrEmpty(entry.Name))
                            {
                                // Directory
                                if (!Directory.Exists(targetPath)) Directory.CreateDirectory(targetPath);
                            }
                            else
                            {
                                string parent = Path.GetDirectoryName(targetPath);
                                if (!string.IsNullOrEmpty(parent) && !Directory.Exists(parent))
                                {
                                    Directory.CreateDirectory(parent);
                                }

                                entry.ExtractToFile(targetPath, true);
                            }

                            if (current % 15 == 0 || current == total)
                            {
                                int pct = 10 + (int)((float)current / total * 75.0f);
                                UpdateUI(pct, "Extracting files: " + current + " / " + total, entry.Name);
                            }
                        }
                    }
                }

                // Step 4: Create Desktop & Start Menu Shortcuts
                UpdateUI(90, "Creating shortcuts...", "Adding Desktop and Start Menu icons");
                string appExe = Path.Combine(destDir, "OrbitKeeps.exe");

                string desktop = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
                string desktopLnk = Path.Combine(desktop, "Hangify.lnk");
                CreateShortcut(desktopLnk, appExe, destDir, "HANGIFY™ Desktop Companion");

                string startMenu = Environment.GetFolderPath(Environment.SpecialFolder.Programs);
                string startMenuLnk = Path.Combine(startMenu, "Hangify.lnk");
                CreateShortcut(startMenuLnk, appExe, destDir, "HANGIFY™ Desktop Companion");

                // Step 4.2: Register Windows Startup (Startup folder shortcut + Registry Run keys)
                try
                {
                    string startupDir = Environment.GetFolderPath(Environment.SpecialFolder.Startup);
                    if (Directory.Exists(startupDir))
                    {
                        string appPath = Path.Combine(destDir, "resources", "app");
                        string startupArgs = "\"" + appPath + "\" --hidden --startup";
                        string startupLnk = Path.Combine(startupDir, "Hangify.lnk");
                        CreateShortcut(startupLnk, appExe, destDir, "HANGIFY Desktop Auto-Start", startupArgs);
                    }
                }
                catch { }

                try
                {
                    using (Microsoft.Win32.RegistryKey runKey = Microsoft.Win32.Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Run", true))
                    {
                        if (runKey != null)
                        {
                            string appPath = Path.Combine(destDir, "resources", "app");
                            string runCmd = "\"" + appExe + "\" \"" + appPath + "\" --hidden --startup";
                            runKey.SetValue("HANGIFY", runCmd);
                            runKey.SetValue("OrbitKeeps", runCmd);
                        }
                    }
                }
                catch { }

                // Step 4.5: Register in Windows Add/Remove Programs (Control Panel)
                try
                {
                    using (Microsoft.Win32.RegistryKey key = Microsoft.Win32.Registry.CurrentUser.CreateSubKey(@"Software\Microsoft\Windows\CurrentVersion\Uninstall\OrbitKeeps"))
                    {
                        if (key != null)
                        {
                            key.SetValue("DisplayName", "HANGIFY™ Desktop Companion");
                            key.SetValue("DisplayVersion", "2.4.0");
                            key.SetValue("Publisher", "Hangify");
                            key.SetValue("InstallLocation", destDir);
                            key.SetValue("DisplayIcon", appExe);
                            key.SetValue("UninstallString", "cmd /c taskkill /F /IM OrbitKeeps.exe >nul 2>&1 & del /f \"%APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\Startup\\Hangify.lnk\" >nul 2>&1 & reg delete \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\" /v \"HANGIFY\" /f >nul 2>&1 & reg delete \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\" /v \"OrbitKeeps\" /f >nul 2>&1 & rmdir /S /Q \"" + destDir + "\" & reg delete \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\OrbitKeeps\" /f");
                            key.SetValue("NoModify", 1, Microsoft.Win32.RegistryValueKind.DWord);
                            key.SetValue("NoRepair", 1, Microsoft.Win32.RegistryValueKind.DWord);
                            key.SetValue("EstimatedSize", 180000, Microsoft.Win32.RegistryValueKind.DWord);
                        }
                    }
                }
                catch { }

                // Step 5: Finished
                UpdateUI(100, "✓ Installation Complete!", "Launching HANGIFY™ Desktop Companion...");
                Thread.Sleep(800);

                // Launch OrbitKeeps
                if (File.Exists(appExe))
                {
                    Process.Start(new ProcessStartInfo
                    {
                        FileName = appExe,
                        WorkingDirectory = destDir,
                        UseShellExecute = true
                    });
                }

                Thread.Sleep(1200);
                this.Invoke((MethodInvoker)delegate { this.Close(); });
            }
            catch (Exception ex)
            {
                this.Invoke((MethodInvoker)delegate {
                    MessageBox.Show(this, "Installation encountered an issue:\n\n" + ex.Message, "ORBITKEEPS Setup", MessageBoxButtons.OK, MessageBoxIcon.Error);
                    this.Close();
                });
            }
        }

        private void CreateShortcut(string linkPath, string targetPath, string workingDir, string description, string arguments = "")
        {
            try
            {
                Type shellType = Type.GetTypeFromProgID("WScript.Shell");
                if (shellType == null) return;
                object shell = Activator.CreateInstance(shellType);
                object shortcut = shellType.InvokeMember("CreateShortcut", BindingFlags.InvokeMethod, null, shell, new object[] { linkPath });
                Type shortcutType = shortcut.GetType();
                shortcutType.InvokeMember("TargetPath", BindingFlags.SetProperty, null, shortcut, new object[] { targetPath });
                shortcutType.InvokeMember("WorkingDirectory", BindingFlags.SetProperty, null, shortcut, new object[] { workingDir });
                shortcutType.InvokeMember("Description", BindingFlags.SetProperty, null, shortcut, new object[] { description });
                shortcutType.InvokeMember("IconLocation", BindingFlags.SetProperty, null, shortcut, new object[] { targetPath + ",0" });
                if (!string.IsNullOrEmpty(arguments))
                {
                    shortcutType.InvokeMember("Arguments", BindingFlags.SetProperty, null, shortcut, new object[] { arguments });
                }
                shortcutType.InvokeMember("Save", BindingFlags.InvokeMethod, null, shortcut, null);
            }
            catch { }
        }

        private void UpdateUI(int percent, string status, string detail)
        {
            if (this.IsDisposed || !this.IsHandleCreated) return;
            this.Invoke((MethodInvoker)delegate {
                progressBar.Value = Math.Min(100, Math.Max(0, percent));
                lblStatus.Text = status;
                lblDetail.Text = detail;
            });
        }
    }

    static class Program
    {
        [STAThread]
        static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new InstallerForm());
        }
    }
}
