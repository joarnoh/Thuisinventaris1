/* Vertalingen. Eén regel per tekst: Nederlands|Engels|Duits|Frans|Chinees. Het Nederlands moet exact gelijk zijn aan de tekst in de app.
   Zinnen met een naam of getal erin staan onderaan bij PATTERNS. */
const TEXTS=Object.fromEntries(`
Instellingen|Settings|Einstellungen|Réglages|设置
Spullen|Items|Gegenstände|Objets|物品
Scannen|Scan|Scannen|Scanner|扫描
Locaties|Locations|Orte|Emplacements|位置
Familie|Family|Familie|Famille|家庭
Hoofdmenu|Main menu|Hauptmenü|Menu principal|主菜单
Taal|Language|Sprache|Langue|语言
Laden…|Loading…|Laden…|Chargement…|加载中…
Annuleren|Cancel|Abbrechen|Annuler|取消
Sluiten|Close|Schließen|Fermer|关闭
Leden|Members|Mitglieder|Membres|成员
Leden laden lukt niet|Loading members failed|Mitglieder konnten nicht geladen werden|Impossible de charger les membres|无法加载成员
Alleen jij|Only you|Nur du|Vous uniquement|只有你
Nodig iemand uit om samen te werken.|Invite someone to work together.|Lade jemanden ein, um zusammenzuarbeiten.|Invitez quelqu’un pour collaborer.|邀请他人一起管理。
Lid verwijderen?|Remove member?|Mitglied entfernen?|Retirer ce membre ?|移除成员？
verliest meteen de toegang tot de spullen, bestanden en chat van je familie. De spullen zelf blijven. Uitnodigingslinks die nog openstaan, werken daarna niet meer.|immediately loses access to your family’s items, files and chat. The items themselves remain. Open invitation links will stop working.|verliert sofort den Zugriff auf Gegenstände, Dateien und Chat deiner Familie. Die Gegenstände selbst bleiben. Offene Einladungslinks funktionieren danach nicht mehr.|perd immédiatement l’accès aux objets, aux fichiers et à la discussion de votre famille. Les objets restent. Les liens d’invitation encore ouverts ne fonctionneront plus.|将立即失去对你家庭的物品、文件和聊天的访问权限。物品本身会保留。尚未使用的邀请链接将失效。
Het lid is verwijderd.|The member has been removed.|Das Mitglied wurde entfernt.|Le membre a été retiré.|该成员已被移除。
Lid worden van deze familie?|Join this family?|Dieser Familie beitreten?|Rejoindre cette famille ?|加入这个家庭？
Lid worden|Join|Beitreten|Rejoindre|加入
Je verlaat dan je huidige familie en verliest daar de toegang.|You will then leave your current family and lose access to it.|Du verlässt dann deine aktuelle Familie und verlierst dort den Zugriff.|Vous quitterez alors votre famille actuelle et en perdrez l’accès.|你将离开当前家庭并失去其访问权限。
Alle leden van die familie zien daarna jouw naam, en jij ziet hun spullen.|All members of that family will then see your name, and you will see their items.|Alle Mitglieder dieser Familie sehen danach deinen Namen, und du siehst ihre Gegenstände.|Tous les membres de cette famille verront alors votre nom, et vous verrez leurs objets.|之后该家庭的所有成员都能看到你的名字，你也能看到他们的物品。
Let op: je spullen verhuizen mee|Note: your items will move too|Achtung: Deine Gegenstände ziehen mit um|Attention : vos objets seront transférés|注意：你的物品会一起转移
Controleer of je de afzender kent.|Check that you know the sender.|Prüfe, ob du den Absender kennst.|Vérifiez que vous connaissez l’expéditeur.|请确认你认识发送者。
Ken je deze persoon niet? Stop dan hier.|Don’t know this person? Then stop here.|Kennst du diese Person nicht? Dann brich hier ab.|Vous ne connaissez pas cette personne ? Arrêtez-vous ici.|不认识此人？请就此停止。
Al je spullen, locaties, dozen en bestanden gaan naar die familie.|All your items, locations, boxes and files will go to that family.|Alle deine Gegenstände, Orte, Kisten und Dateien gehen an diese Familie.|Tous vos objets, emplacements, boîtes et fichiers iront à cette famille.|你的所有物品、位置、箱子和文件都将转移到该家庭。
Je eigen familie wordt opgeheven. Alle leden kunnen je spullen dan zien, wijzigen en verwijderen. Dit kan niet ongedaan worden gemaakt.|Your own family will be dissolved. All members will then be able to see, change and delete your items. This cannot be undone.|Deine eigene Familie wird aufgelöst. Alle Mitglieder können deine Gegenstände dann sehen, ändern und löschen. Das kann nicht rückgängig gemacht werden.|Votre propre famille sera supprimée. Tous les membres pourront alors voir, modifier et supprimer vos objets. Cette action est irréversible.|你自己的家庭将被解散。所有成员都可以查看、更改和删除你的物品。此操作无法撤销。
Typ VERHUIZEN om te bevestigen|Type MOVE to confirm|Tippe UMZIEHEN zur Bestätigung|Tapez TRANSFÉRER pour confirmer|请输入“转移”以确认
Spullen verhuizen|Move items|Gegenstände umziehen|Transférer les objets|转移物品
VERHUIZEN|MOVE|UMZIEHEN|TRANSFÉRER|转移
Typ VERHUIZEN om door te gaan.|Type MOVE to continue.|Tippe UMZIEHEN, um fortzufahren.|Tapez TRANSFÉRER pour continuer.|请输入“转移”以继续。
Deze pagina kon niet laden. Controleer je internetverbinding.|This page could not load. Check your internet connection.|Diese Seite konnte nicht geladen werden. Prüfe deine Internetverbindung.|Impossible de charger cette page. Vérifiez votre connexion internet.|无法加载此页面。请检查网络连接。
Het maximum aantal waarden voor vandaag is bereikt. Probeer het morgen opnieuw.|The maximum number of values for today has been reached. Try again tomorrow.|Die maximale Anzahl an Werten für heute ist erreicht. Versuche es morgen erneut.|Le nombre maximal d’estimations pour aujourd’hui est atteint. Réessayez demain.|今日查询次数已达上限，请明天再试。
Alleen de eigenaar kan leden verwijderen.|Only the owner can remove members.|Nur der Eigentümer kann Mitglieder entfernen.|Seul le propriétaire peut retirer des membres.|只有所有者可以移除成员。
Je familie heeft het maximum bereikt. Verwijder eerst iets.|Your family has reached the maximum. Delete something first.|Deine Familie hat das Maximum erreicht. Lösche zuerst etwas.|Votre famille a atteint le maximum. Supprimez d’abord quelque chose.|你的家庭已达到上限，请先删除一些内容。
Je stuurt te veel berichten achter elkaar. Wacht een minuut.|You are sending too many messages. Wait a minute.|Du sendest zu viele Nachrichten hintereinander. Warte eine Minute.|Vous envoyez trop de messages. Attendez une minute.|你发送消息过于频繁，请等待一分钟。
Verwijderen|Delete|Löschen|Supprimer|删除
Bewerken|Edit|Bearbeiten|Modifier|编辑
Wijzigen|Change|Ändern|Modifier|更改
Opslaan|Save|Speichern|Enregistrer|保存
Wijzigingen opslaan|Save changes|Änderungen speichern|Enregistrer les modifications|保存更改
Zoeken|Search|Suchen|Rechercher|搜索
Alles|All|Alle|Tout|全部
Naam|Name|Name|Nom|名称
Locatie|Location|Ort|Emplacement|位置
Aantal|Quantity|Anzahl|Quantité|数量
Er ging iets mis. Probeer het opnieuw.|Something went wrong. Please try again.|Etwas ist schiefgelaufen. Bitte versuche es erneut.|Une erreur s’est produite. Réessayez.|出错了，请重试。
Gegevens laden lukt niet. Ververs de pagina.|Loading your data failed. Refresh the page.|Die Daten konnten nicht geladen werden. Lade die Seite neu.|Impossible de charger les données. Actualisez la page.|无法加载数据，请刷新页面。
Al je spullen overzichtelijk op één plek.|All your things neatly in one place.|Alle deine Dinge übersichtlich an einem Ort.|Toutes vos affaires réunies au même endroit.|所有物品，一目了然。
Account maken|Create account|Konto erstellen|Créer un compte|创建账户
Inloggen|Sign in|Anmelden|Se connecter|登录
Maak een account om je inventaris te beheren.|Create an account to manage your inventory.|Erstelle ein Konto, um dein Inventar zu verwalten.|Créez un compte pour gérer votre inventaire.|创建账户以管理您的物品清单。
Log in om je spullen te bekijken.|Sign in to view your items.|Melde dich an, um deine Gegenstände zu sehen.|Connectez-vous pour voir vos objets.|登录以查看您的物品。
E-mailadres|Email address|E-Mail-Adresse|Adresse e-mail|电子邮箱
naam@voorbeeld.nl|name@example.com|name@beispiel.de|nom@exemple.fr|name@example.com
Wachtwoord|Password|Passwort|Mot de passe|密码
Herhaal wachtwoord|Repeat password|Passwort wiederholen|Répéter le mot de passe|再次输入密码
Ik ga akkoord met de gebruiksvoorwaarden en heb de privacyverklaring gelezen.|I agree to the terms of use and have read the privacy policy.|Ich stimme den Nutzungsbedingungen zu und habe die Datenschutzerklärung gelesen.|J’accepte les conditions d’utilisation et j’ai lu la politique de confidentialité.|我同意使用条款，并已阅读隐私政策。
Ga eerst akkoord met de gebruiksvoorwaarden.|Please agree to the terms of use first.|Bitte stimme zuerst den Nutzungsbedingungen zu.|Acceptez d’abord les conditions d’utilisation.|请先同意使用条款。
Gebruiksvoorwaarden|Terms of use|Nutzungsbedingungen|Conditions d’utilisation|使用条款
Privacyverklaring|Privacy policy|Datenschutzerklärung|Politique de confidentialité|隐私政策
Cloudflare beveiligingscontrole|Cloudflare security check|Cloudflare-Sicherheitsprüfung|Contrôle de sécurité Cloudflare|Cloudflare 安全验证
Account aanmaken|Create account|Konto erstellen|Créer le compte|创建账户
Wachtwoord vergeten?|Forgot password?|Passwort vergessen?|Mot de passe oublié ?|忘记密码？
Heb je al een account?|Already have an account?|Hast du schon ein Konto?|Vous avez déjà un compte ?|已有账户？
Nog geen account?|No account yet?|Noch kein Konto?|Pas encore de compte ?|还没有账户？
De Cloudflare-controle kon niet laden. Controleer je internetverbinding en vernieuw de pagina.|The Cloudflare check could not load. Check your internet connection and refresh the page.|Die Cloudflare-Prüfung konnte nicht geladen werden. Prüfe deine Internetverbindung und lade die Seite neu.|Le contrôle Cloudflare n’a pas pu se charger. Vérifiez votre connexion et actualisez la page.|无法加载 Cloudflare 验证。请检查网络连接并刷新页面。
De Cloudflare-controle kon niet worden weergegeven. Vernieuw de pagina.|The Cloudflare check could not be shown. Refresh the page.|Die Cloudflare-Prüfung konnte nicht angezeigt werden. Lade die Seite neu.|Le contrôle Cloudflare n’a pas pu s’afficher. Actualisez la page.|无法显示 Cloudflare 验证，请刷新页面。
Voltooi eerst de Cloudflare-controle.|Complete the Cloudflare check first.|Schließe zuerst die Cloudflare-Prüfung ab.|Terminez d’abord le contrôle Cloudflare.|请先完成 Cloudflare 验证。
De database is niet gekoppeld. Controleer config.js.|The database is not connected. Check config.js.|Die Datenbank ist nicht verbunden. Prüfe config.js.|La base de données n’est pas reliée. Vérifiez config.js.|数据库未连接，请检查 config.js。
Je wachtwoord moet minimaal 10 tekens bevatten.|Your password must be at least 10 characters long.|Dein Passwort muss mindestens 10 Zeichen haben.|Votre mot de passe doit contenir au moins 10 caractères.|密码至少需要 10 个字符。
De wachtwoorden komen niet overeen.|The passwords do not match.|Die Passwörter stimmen nicht überein.|Les mots de passe ne correspondent pas.|两次输入的密码不一致。
Even wachten…|One moment…|Einen Moment…|Un instant…|请稍候…
Te veel verzoeken. Wacht enkele minuten en probeer opnieuw.|Too many requests. Wait a few minutes and try again.|Zu viele Anfragen. Warte ein paar Minuten und versuche es erneut.|Trop de demandes. Patientez quelques minutes et réessayez.|请求过多，请几分钟后重试。
Registreren is niet gelukt. Controleer je gegevens en probeer opnieuw.|Sign-up failed. Check your details and try again.|Die Registrierung ist fehlgeschlagen. Prüfe deine Angaben und versuche es erneut.|L’inscription a échoué. Vérifiez vos données et réessayez.|注册失败，请检查信息后重试。
Inloggen is niet gelukt. Controleer je e-mailadres en wachtwoord.|Sign-in failed. Check your email address and password.|Die Anmeldung ist fehlgeschlagen. Prüfe E-Mail-Adresse und Passwort.|La connexion a échoué. Vérifiez votre adresse e-mail et votre mot de passe.|登录失败，请检查邮箱和密码。
Bijna klaar: bevestig je e-mailadres via de link die we hebben gestuurd en log daarna in.|Almost done: confirm your email address using the link we sent, then sign in.|Fast fertig: Bestätige deine E-Mail-Adresse über den Link, den wir gesendet haben, und melde dich dann an.|Presque terminé : confirmez votre adresse e-mail via le lien envoyé, puis connectez-vous.|即将完成：请通过我们发送的链接确认邮箱，然后登录。
Er is iets misgegaan. Probeer opnieuw.|Something went wrong. Try again.|Etwas ist schiefgelaufen. Versuche es erneut.|Une erreur s’est produite. Réessayez.|出错了，请重试。
Wachtwoord vergeten|Forgot password|Passwort vergessen|Mot de passe oublié|忘记密码
Vul je e-mailadres in. Als het adres bij een account hoort, ontvang je een herstel-link.|Enter your email address. If it belongs to an account, you will receive a recovery link.|Gib deine E-Mail-Adresse ein. Gehört sie zu einem Konto, erhältst du einen Link zum Zurücksetzen.|Saisissez votre adresse e-mail. Si elle correspond à un compte, vous recevrez un lien de réinitialisation.|请输入邮箱。如果该邮箱已注册，您会收到重置链接。
Link versturen|Send link|Link senden|Envoyer le lien|发送链接
De herstel-aanvraag kon niet worden verwerkt. Probeer het later opnieuw.|The recovery request could not be processed. Try again later.|Die Anfrage konnte nicht verarbeitet werden. Versuche es später erneut.|La demande n’a pas pu être traitée. Réessayez plus tard.|无法处理重置请求，请稍后重试。
Als dit e-mailadres bekend is, is er een herstel-link verstuurd.|If this email address is known, a recovery link has been sent.|Falls diese E-Mail-Adresse bekannt ist, wurde ein Link gesendet.|Si cette adresse est connue, un lien a été envoyé.|如果该邮箱已注册，重置链接已发送。
Uitloggen?|Sign out?|Abmelden?|Se déconnecter ?|退出登录？
Weet je zeker dat je wilt uitloggen?|Are you sure you want to sign out?|Möchtest du dich wirklich abmelden?|Voulez-vous vraiment vous déconnecter ?|确定要退出登录吗？
Uitloggen|Sign out|Abmelden|Se déconnecter|退出登录
Wachtwoord wijzigen|Change password|Passwort ändern|Changer le mot de passe|更改密码
Kies een nieuw wachtwoord van minimaal 10 tekens.|Choose a new password of at least 10 characters.|Wähle ein neues Passwort mit mindestens 10 Zeichen.|Choisissez un nouveau mot de passe d’au moins 10 caractères.|请设置至少 10 个字符的新密码。
Nieuw wachtwoord|New password|Neues Passwort|Nouveau mot de passe|新密码
Minimaal 10 tekens.|At least 10 characters.|Mindestens 10 Zeichen.|Au moins 10 caractères.|至少 10 个字符。
Wijzigen lukt niet. Log opnieuw in en probeer het nog eens.|Changing failed. Sign in again and retry.|Ändern fehlgeschlagen. Melde dich neu an und versuche es noch einmal.|La modification a échoué. Reconnectez-vous et réessayez.|更改失败，请重新登录后再试。
Wachtwoord gewijzigd.|Password changed.|Passwort geändert.|Mot de passe modifié.|密码已更改。
Account verwijderen|Delete account|Konto löschen|Supprimer le compte|删除账户
Account verwijderen?|Delete account?|Konto löschen?|Supprimer le compte ?|删除账户？
Je account, profiel en chatberichten worden definitief verwijderd. Ben je de laatste in dit huishouden, dan verdwijnen ook alle spullen, foto's en andere bestanden. Ben je eigenaar en zijn er nog andere leden, dan wordt het langst aangesloten lid eigenaar. Typ VERWIJDER om te bevestigen.|Your account, profile and chat messages will be permanently deleted. If you are the last one in this household, all items, photos and other files disappear too. If you are the owner and there are other members, the longest-standing member becomes the owner. Type DELETE to confirm.|Dein Konto, Profil und deine Chatnachrichten werden endgültig gelöscht. Bist du die letzte Person in diesem Haushalt, verschwinden auch alle Gegenstände, Fotos und anderen Dateien. Bist du Eigentümer und gibt es weitere Mitglieder, wird das am längsten zugehörige Mitglied Eigentümer. Tippe LÖSCHEN zur Bestätigung.|Votre compte, votre profil et vos messages seront définitivement supprimés. Si vous êtes la dernière personne du foyer, tous les objets, photos et autres fichiers disparaissent aussi. Si vous êtes propriétaire et qu’il reste d’autres membres, le plus ancien devient propriétaire. Tapez SUPPRIMER pour confirmer.|您的账户、个人资料和聊天消息将被永久删除。如果您是该家庭的最后一位成员，所有物品、照片和其他文件也会删除。如果您是所有者且还有其他成员，加入时间最长的成员将成为所有者。请输入“删除”以确认。
Bevestiging|Confirmation|Bestätigung|Confirmation|确认
Definitief verwijderen|Delete permanently|Endgültig löschen|Supprimer définitivement|永久删除
VERWIJDER|DELETE|LÖSCHEN|SUPPRIMER|删除
Typ VERWIJDER om door te gaan.|Type DELETE to continue.|Tippe LÖSCHEN, um fortzufahren.|Tapez SUPPRIMER pour continuer.|请输入“删除”以继续。
Je account is verwijderd.|Your account has been deleted.|Dein Konto wurde gelöscht.|Votre compte a été supprimé.|您的账户已删除。
Je familie is aangemaakt.|Your family has been created.|Deine Familie wurde erstellt.|Votre famille a été créée.|家庭已创建。
Geen geldige uitnodigingslink gevonden.|No valid invitation link found.|Kein gültiger Einladungslink gefunden.|Aucun lien d’invitation valide trouvé.|未找到有效的邀请链接。
Je bent lid geworden van de familie.|You have joined the family.|Du bist der Familie beigetreten.|Vous avez rejoint la famille.|您已加入该家庭。
Uitnodigingslink gekopieerd.|Invitation link copied.|Einladungslink kopiert.|Lien d’invitation copié.|邀请链接已复制。
Kopieer deze uitnodigingslink:|Copy this invitation link:|Kopiere diesen Einladungslink:|Copiez ce lien d’invitation :|请复制此邀请链接：
Er zijn nog geen andere leden om het eigenaarschap aan over te dragen.|There are no other members to transfer ownership to yet.|Es gibt noch keine anderen Mitglieder, denen du die Eigentümerrolle übertragen kannst.|Il n’y a pas encore d’autre membre à qui transférer la propriété.|还没有其他成员可以接收所有权。
Eigenaarschap overdragen|Transfer ownership|Eigentümerrolle übertragen|Transférer la propriété|转让所有权
De nieuwe eigenaar beheert de uitnodigingen. Jij blijft lid en kunt de familie daarna verlaten. Alleen de nieuwe eigenaar kan dit terugdraaien.|The new owner manages the invitations. You remain a member and can then leave the family. Only the new owner can undo this.|Der neue Eigentümer verwaltet die Einladungen. Du bleibst Mitglied und kannst die Familie danach verlassen. Nur der neue Eigentümer kann das rückgängig machen.|Le nouveau propriétaire gère les invitations. Vous restez membre et pouvez ensuite quitter la famille. Seul le nouveau propriétaire peut annuler cela.|新所有者将管理邀请。您仍是成员，之后可以退出家庭。只有新所有者可以撤销此操作。
Overdragen|Transfer|Übertragen|Transférer|转让
Het eigenaarschap is overgedragen.|Ownership has been transferred.|Die Eigentümerrolle wurde übertragen.|La propriété a été transférée.|所有权已转让。
Nieuwe eigenaar|New owner|Neuer Eigentümer|Nouveau propriétaire|新所有者
Familie verlaten?|Leave family?|Familie verlassen?|Quitter la famille ?|退出家庭？
Je verliest direct toegang tot deze familie en de bijbehorende inventaris. De familie, spullen en locaties blijven bestaan voor de andere leden. Dit kan niet ongedaan worden gemaakt vanuit de app.|You immediately lose access to this family and its inventory. The family, items and locations remain for the other members. This cannot be undone from the app.|Du verlierst sofort den Zugang zu dieser Familie und ihrem Inventar. Familie, Gegenstände und Orte bleiben für die anderen Mitglieder bestehen. Das lässt sich in der App nicht rückgängig machen.|Vous perdez immédiatement l’accès à cette famille et à son inventaire. La famille, les objets et les emplacements restent pour les autres membres. Cette action est irréversible dans l’application.|您将立即失去对该家庭及其清单的访问权限。家庭、物品和位置会为其他成员保留。此操作无法在应用中撤销。
Typ VERLATEN om te bevestigen|Type LEAVE to confirm|Tippe VERLASSEN zur Bestätigung|Tapez QUITTER pour confirmer|请输入“退出”以确认
Familie verlaten|Leave family|Familie verlassen|Quitter la famille|退出家庭
VERLATEN|LEAVE|VERLASSEN|QUITTER|退出
Typ VERLATEN om door te gaan.|Type LEAVE to continue.|Tippe VERLASSEN, um fortzufahren.|Tapez QUITTER pour continuer.|请输入“退出”以继续。
Je hebt de familie verlaten.|You have left the family.|Du hast die Familie verlassen.|Vous avez quitté la famille.|您已退出该家庭。
Je moet ingelogd zijn.|You must be signed in.|Du musst angemeldet sein.|Vous devez être connecté.|您需要先登录。
Je bent al lid van een familie.|You are already a member of a family.|Du bist bereits Mitglied einer Familie.|Vous êtes déjà membre d’une famille.|您已是某个家庭的成员。
Alleen de eigenaar mag uitnodigen.|Only the owner can invite people.|Nur der Eigentümer darf einladen.|Seul le propriétaire peut inviter.|只有所有者可以邀请。
Ongeldige uitnodigingslink.|Invalid invitation link.|Ungültiger Einladungslink.|Lien d’invitation non valide.|邀请链接无效。
Deze uitnodigingslink is ongeldig of verlopen.|This invitation link is invalid or has expired.|Dieser Einladungslink ist ungültig oder abgelaufen.|Ce lien d’invitation n’est pas valide ou a expiré.|此邀请链接无效或已过期。
Je bent al lid van deze familie.|You are already a member of this family.|Du bist bereits Mitglied dieser Familie.|Vous êtes déjà membre de cette famille.|您已是该家庭的成员。
Draag eerst het eigenaarschap van je huidige familie over.|First transfer ownership of your current family.|Übertrage zuerst die Eigentümerrolle deiner jetzigen Familie.|Transférez d’abord la propriété de votre famille actuelle.|请先转让您当前家庭的所有权。
Je moet ingelogd zijn om een familie te verlaten.|You must be signed in to leave a family.|Du musst angemeldet sein, um eine Familie zu verlassen.|Vous devez être connecté pour quitter une famille.|您需要登录才能退出家庭。
Je bent niet gekoppeld aan een familie.|You are not linked to a family.|Du gehörst zu keiner Familie.|Vous n’êtes rattaché à aucune famille.|您尚未加入任何家庭。
De eigenaar kan de familie niet verlaten. Draag eerst het eigenaarschap over.|The owner cannot leave the family. Transfer ownership first.|Der Eigentümer kann die Familie nicht verlassen. Übertrage zuerst die Eigentümerrolle.|Le propriétaire ne peut pas quitter la famille. Transférez d’abord la propriété.|所有者不能退出家庭，请先转让所有权。
De laatste gebruiker kan de familie niet verlaten.|The last user cannot leave the family.|Der letzte Nutzer kann die Familie nicht verlassen.|Le dernier utilisateur ne peut pas quitter la famille.|最后一位用户不能退出家庭。
Je lidmaatschap kon niet worden gevonden.|Your membership could not be found.|Deine Mitgliedschaft wurde nicht gefunden.|Votre adhésion est introuvable.|找不到您的成员信息。
Alleen de eigenaar kan het eigenaarschap overdragen.|Only the owner can transfer ownership.|Nur der Eigentümer kann die Rolle übertragen.|Seul le propriétaire peut transférer la propriété.|只有所有者可以转让所有权。
Kies een ander familielid.|Choose another family member.|Wähle ein anderes Familienmitglied.|Choisissez un autre membre de la famille.|请选择其他家庭成员。
Deze persoon is geen lid van je familie.|This person is not a member of your family.|Diese Person gehört nicht zu deiner Familie.|Cette personne n’est pas membre de votre famille.|此人不是您的家庭成员。
Deze doos bestaat niet meer.|This box no longer exists.|Diesen Karton gibt es nicht mehr.|Ce carton n’existe plus.|该箱子已不存在。
Maak eerst een locatie aan.|Create a location first.|Lege zuerst einen Ort an.|Créez d’abord un emplacement.|请先创建一个位置。
Nieuw voorwerp|New item|Neuer Gegenstand|Nouvel objet|新物品
Voorwerp is terug.|Item is back.|Gegenstand ist zurück.|L’objet est revenu.|物品已归还。
Uitlenen|Lend|Verleihen|Prêter|借出
Retour|Returned|Zurück|Rendu|已归还
Uitgeleend.|Lent out.|Verliehen.|Prêté.|已借出。
Voorwerp verwijderen?|Delete item?|Gegenstand löschen?|Supprimer l’objet ?|删除物品？
Voorwerp verwijderd.|Item deleted.|Gegenstand gelöscht.|Objet supprimé.|物品已删除。
Nieuwe locatie|New location|Neuer Ort|Nouvel emplacement|新位置
Bijvoorbeeld Garage – Kast 1.|For example Garage – Cabinet 1.|Zum Beispiel Garage – Schrank 1.|Par exemple Garage – Armoire 1.|例如：车库 – 1号柜。
Toevoegen|Add|Hinzufügen|Ajouter|添加
Deze locatie bestaat al.|This location already exists.|Diesen Ort gibt es bereits.|Cet emplacement existe déjà.|该位置已存在。
Locatie toegevoegd.|Location added.|Ort hinzugefügt.|Emplacement ajouté.|位置已添加。
Er ligt nog 1 voorwerp op deze locatie.|There is still 1 item at this location.|An diesem Ort liegt noch 1 Gegenstand.|Il reste 1 objet à cet emplacement.|该位置还有 1 件物品。
Er staat nog een doos op deze locatie.|There is still a box at this location.|An diesem Ort steht noch ein Karton.|Il reste un carton à cet emplacement.|该位置还有箱子。
Locatie verwijderen?|Delete location?|Ort löschen?|Supprimer l’emplacement ?|删除位置？
Locatie verwijderd.|Location deleted.|Ort gelöscht.|Emplacement supprimé.|位置已删除。
Uitnodiging ingetrokken.|Invitation withdrawn.|Einladung zurückgezogen.|Invitation retirée.|邀请已撤回。
Alles thuis op één plek.|Everything at home in one place.|Alles zu Hause an einem Ort.|Toute la maison au même endroit.|家中一切，尽在一处。
Bewaar overzicht over spullen, opslagplekken en uitnodigingen. Deel je inventaris eenvoudig met je huishouden.|Keep track of items, storage places and invitations. Share your inventory easily with your household.|Behalte Gegenstände, Lagerplätze und Einladungen im Blick. Teile dein Inventar einfach mit deinem Haushalt.|Gardez une vue d’ensemble des objets, rangements et invitations. Partagez facilement votre inventaire avec votre foyer.|轻松掌握物品、存放位置和邀请，并与家人共享清单。
Je bent nog niet gekoppeld aan een familie|You are not linked to a family yet|Du gehörst noch zu keiner Familie|Vous n’êtes pas encore rattaché à une famille|您尚未加入家庭
Maak een nieuw huishouden aan of accepteer een uitnodiging om samen een inventaris te beheren.|Create a new household or accept an invitation to manage an inventory together.|Lege einen neuen Haushalt an oder nimm eine Einladung an, um gemeinsam ein Inventar zu führen.|Créez un nouveau foyer ou acceptez une invitation pour gérer un inventaire ensemble.|创建新家庭或接受邀请，共同管理清单。
Nieuwe familie aanmaken|Create new family|Neue Familie erstellen|Créer une nouvelle famille|创建新家庭
Je hebt een uitnodiging ontvangen. Accepteer deze om lid te worden van de familie.|You have received an invitation. Accept it to join the family.|Du hast eine Einladung erhalten. Nimm sie an, um der Familie beizutreten.|Vous avez reçu une invitation. Acceptez-la pour rejoindre la famille.|您收到了邀请，接受后即可加入该家庭。
Uitnodiging accepteren|Accept invitation|Einladung annehmen|Accepter l’invitation|接受邀请
Gebruikt|Used|Verwendet|Utilisée|已使用
Verlopen|Expired|Abgelaufen|Expiré|已过期
Actief|Active|Aktiv|Active|有效
Intrekken|Withdraw|Zurückziehen|Retirer|撤回
Uitnodiging|Invitation|Einladung|Invitation|邀请
Eigenaarschap beheren|Manage ownership|Eigentümerrolle verwalten|Gérer la propriété|管理所有权
Je bent eigenaar van deze familie. Wil je de familie verlaten, draag dan eerst het eigenaarschap over aan een ander lid.|You own this family. If you want to leave, transfer ownership to another member first.|Du bist Eigentümer dieser Familie. Möchtest du sie verlassen, übertrage zuerst die Rolle an ein anderes Mitglied.|Vous êtes propriétaire de cette famille. Pour la quitter, transférez d’abord la propriété à un autre membre.|您是该家庭的所有者。如需退出，请先将所有权转让给其他成员。
Je kunt de familie verlaten. De familie en inventaris blijven beschikbaar voor de overige leden. Je verliest daarna zelf de toegang.|You can leave the family. The family and inventory remain available to the other members. You will lose access yourself.|Du kannst die Familie verlassen. Familie und Inventar bleiben für die übrigen Mitglieder verfügbar. Du selbst verlierst den Zugang.|Vous pouvez quitter la famille. La famille et l’inventaire restent disponibles pour les autres membres. Vous n’y aurez plus accès.|您可以退出家庭。家庭和清单会为其他成员保留，但您将失去访问权限。
Werk samen aan één overzichtelijke inventaris voor je huishouden.|Work together on one clear inventory for your household.|Führt gemeinsam ein übersichtliches Inventar für euren Haushalt.|Gérez ensemble un inventaire clair pour votre foyer.|与家人共同维护一份清晰的物品清单。
Je bent uitgenodigd|You have been invited|Du wurdest eingeladen|Vous êtes invité|您已受邀
Accepteer de uitnodiging om toegang te krijgen tot de gedeelde familie-inventaris.|Accept the invitation to access the shared family inventory.|Nimm die Einladung an, um Zugang zum gemeinsamen Familieninventar zu erhalten.|Acceptez l’invitation pour accéder à l’inventaire familial partagé.|接受邀请以访问共享的家庭清单。
Leden uitnodigen|Invite members|Mitglieder einladen|Inviter des membres|邀请成员
Voeg iemand toe aan je huishouden met een persoonlijke uitnodigingslink.|Add someone to your household with a personal invitation link.|Füge jemanden mit einem persönlichen Einladungslink zu deinem Haushalt hinzu.|Ajoutez quelqu’un à votre foyer avec un lien d’invitation personnel.|通过专属邀请链接将他人加入您的家庭。
Uitnodigingslink aanmaken|Create invitation link|Einladungslink erstellen|Créer un lien d’invitation|创建邀请链接
Uitnodigingen|Invitations|Einladungen|Invitations|邀请
Nog geen uitnodigingen|No invitations yet|Noch keine Einladungen|Pas encore d’invitations|暂无邀请
Wanneer je iemand uitnodigt, verschijnt die hier.|When you invite someone, they appear here.|Wenn du jemanden einlädst, erscheint die Einladung hier.|Les personnes invitées apparaissent ici.|您发出的邀请会显示在这里。
De foto kon niet worden gelezen.|The photo could not be read.|Das Foto konnte nicht gelesen werden.|La photo n’a pas pu être lue.|无法读取照片。
Je profiel is bijgewerkt.|Your profile has been updated.|Dein Profil wurde aktualisiert.|Votre profil a été mis à jour.|个人资料已更新。
Beheer je account en algemene instellingen.|Manage your account and general settings.|Verwalte dein Konto und die allgemeinen Einstellungen.|Gérez votre compte et les réglages généraux.|管理您的账户和常规设置。
Weergave|Display|Anzeige|Affichage|显示
Uiterlijk|Appearance|Darstellung|Apparence|外观
Donkere modus|Dark mode|Dunkler Modus|Mode sombre|深色模式
Lichte modus|Light mode|Heller Modus|Mode clair|浅色模式
Wissel tussen licht en donker|Switch between light and dark|Zwischen hell und dunkel wechseln|Basculer entre clair et sombre|切换浅色与深色
Account|Account|Konto|Compte|账户
Mijn profiel|My profile|Mein Profil|Mon profil|我的资料
Web-versie|Web version|Web-Version|Version web|网页版本
Hulp en informatie|Help and information|Hilfe und Informationen|Aide et informations|帮助与信息
Uitleg van de app|How the app works|So funktioniert die App|Découvrir l’application|应用使用说明
Niets gevonden|Nothing found|Nichts gefunden|Aucun résultat|未找到结果
Nog niets opgeslagen|Nothing saved yet|Noch nichts gespeichert|Rien d’enregistré|暂无内容
Probeer een andere zoekterm.|Try a different search term.|Versuche einen anderen Suchbegriff.|Essayez un autre terme.|请尝试其他关键词。
Voeg je eerste voorwerp toe om het hier te zien.|Add your first item to see it here.|Füge deinen ersten Gegenstand hinzu, um ihn hier zu sehen.|Ajoutez votre premier objet pour le voir ici.|添加第一件物品后会显示在这里。
per stuk|each|pro Stück|par pièce|每件
Verplaatsen|Move|Verschieben|Déplacer|移动
Prijs niet automatisch gevonden? Bekijk actuele winkelprijzen|Price not found automatically? View current shop prices|Preis nicht automatisch gefunden? Aktuelle Ladenpreise ansehen|Prix introuvable automatiquement ? Voir les prix actuels|没有自动找到价格？查看当前商店价格
Google Shopping – prijzen bekijken ↗|Google Shopping – view prices ↗|Google Shopping – Preise ansehen ↗|Google Shopping – voir les prix ↗|Google 购物 – 查看价格 ↗
Dit zijn zoekresultaten om zelf te controleren, geen gekoppelde prijs-API. Een tweedehandswaarde wordt niet automatisch berekend.|These are search results for you to check yourself. A second-hand value is not calculated automatically.|Das sind Suchergebnisse zum Selbstprüfen. Ein Gebrauchtwert wird nicht automatisch berechnet.|Ce sont des résultats de recherche à vérifier vous-même. La valeur d’occasion n’est pas calculée automatiquement.|这些是供您自行核对的搜索结果，不会自动计算二手价值。
Nederland|the Netherlands|Niederlande|Pays-Bas|荷兰
europrijzen uit meerdere landen|euro prices from several countries|Europreise aus mehreren Ländern|prix en euros de plusieurs pays|多国欧元价格
internationale europrijzen|international euro prices|internationale Europreise|prix internationaux en euros|国际欧元价格
Google Books geeft één actuele verkoopprijs voor een niet-e-bookuitgave; dit is geen tweedehandsprijs.|Google Books gives one current retail price for a non-e-book edition; this is not a second-hand price.|Google Books nennt einen aktuellen Verkaufspreis für eine gedruckte Ausgabe; das ist kein Gebrauchtpreis.|Google Books indique un prix de vente actuel pour une édition non numérique ; ce n’est pas un prix d’occasion.|Google 图书提供非电子书版本的当前售价，并非二手价格。
Er is maar één prijswaarneming beschikbaar. Zie dit als een ruwe aanwijzing.|Only one price observation is available. Treat this as a rough indication.|Es gibt nur eine Preisbeobachtung. Sieh das als groben Hinweis.|Une seule observation de prix est disponible. C’est une indication approximative.|只有一条价格记录，仅供粗略参考。
Er zijn weinig waarnemingen; controleer de bandbreedte.|There are few observations; check the range.|Es gibt wenige Beobachtungen; prüfe die Spanne.|Il y a peu d’observations ; vérifiez la fourchette.|价格记录较少，请留意价格区间。
De mediaan dempt uitschieters en is daarom geschikter dan alleen de laagste prijs.|The median dampens outliers and is therefore more suitable than just the lowest price.|Der Median dämpft Ausreißer und eignet sich daher besser als nur der niedrigste Preis.|La médiane atténue les valeurs extrêmes et convient donc mieux que le seul prix le plus bas.|中位数可减弱极端值的影响，比最低价更有参考意义。
Prijsinformatie is tijdens deze opzoeking live opgehaald.|Price information was retrieved live during this lookup.|Die Preisinformation wurde bei dieser Suche live abgerufen.|Les prix ont été récupérés en direct lors de cette recherche.|价格信息为本次查询时实时获取。
Open Prices bevat vooral prijswaarnemingen van levensmiddelen. Voor apparaten, meubels en gereedschap zijn vaak geen prijzen beschikbaar. Dit is een winkelprijsindicatie, geen tweedehandswaarde of taxatie.|Open Prices mainly contains grocery prices. Prices for appliances, furniture and tools are often unavailable. This is a shop price indication, not a second-hand value or valuation.|Open Prices enthält vor allem Preise für Lebensmittel. Für Geräte, Möbel und Werkzeug fehlen oft Preise. Das ist ein Richtwert für den Ladenpreis, kein Gebrauchtwert und keine Schätzung.|Open Prices contient surtout des prix alimentaires. Pour les appareils, meubles et outils, il n’y a souvent pas de prix. C’est une indication de prix en magasin, pas une valeur d’occasion ni une expertise.|Open Prices 主要包含食品价格，电器、家具和工具往往没有数据。这是商店参考价，并非二手价值或估价。
Dit is een indicatieve winkelprijs, geen vastgestelde tweedehandswaarde of taxatie.|This is an indicative shop price, not an established second-hand value or valuation.|Das ist ein ungefährer Ladenpreis, kein festgestellter Gebrauchtwert und keine Schätzung.|C’est un prix indicatif en magasin, pas une valeur d’occasion établie ni une expertise.|这是参考零售价，并非确定的二手价值或估价。
Prijswaarnemingen|Price observations|Preisbeobachtungen|Observations de prix|价格记录
Gebied|Area|Gebiet|Zone|地区
Nederlandse waarnemingen|Dutch observations|Niederländische Beobachtungen|Observations néerlandaises|荷兰记录
Er zijn meer waarnemingen dan in deze eerste pagina getoond.|There are more observations than shown here.|Es gibt mehr Beobachtungen als hier gezeigt.|Il existe plus d’observations que celles affichées ici.|还有更多记录未在此显示。
Indicatieve winkelprijs|Indicative shop price|Ungefährer Ladenpreis|Prix indicatif en magasin|参考零售价
Live gegevens|Live data|Live-Daten|Données en direct|实时数据
Laagste|Lowest|Niedrigster|Le plus bas|最低
Mediaan|Median|Median|Médiane|中位数
Hoogste|Highest|Höchster|Le plus élevé|最高
Gebruik deze waarde|Use this value|Diesen Wert verwenden|Utiliser cette valeur|使用此价格
Vul een geldige EAN- of ISBN-code in voor een exacte prijsopvraag. Je kunt ook op naam, merk en model vergelijken.|Enter a valid EAN or ISBN for an exact price lookup. You can also compare by name, brand and model.|Gib eine gültige EAN oder ISBN für eine genaue Preisabfrage ein. Du kannst auch nach Name, Marke und Modell vergleichen.|Saisissez un EAN ou ISBN valide pour une recherche exacte. Vous pouvez aussi comparer par nom, marque et modèle.|请输入有效的 EAN 或 ISBN 以精确查询价格，也可以按名称、品牌和型号比较。
Recente prijswaarnemingen ophalen…|Retrieving recent price observations…|Aktuelle Preisbeobachtungen werden abgerufen…|Récupération des prix récents…|正在获取最近价格…
Live prijsgegevens konden niet worden opgehaald. Controleer je internetverbinding en probeer het opnieuw. Je kunt de waarde ook handmatig invullen.|Live price data could not be retrieved. Check your internet connection and try again. You can also enter the value yourself.|Live-Preisdaten konnten nicht abgerufen werden. Prüfe deine Internetverbindung und versuche es erneut. Du kannst den Wert auch selbst eingeben.|Les prix en direct n’ont pas pu être récupérés. Vérifiez votre connexion et réessayez. Vous pouvez aussi saisir la valeur vous-même.|无法获取实时价格。请检查网络后重试，也可以手动输入价值。
Geen recente prijswaarnemingen gevonden voor deze barcode. De openbare prijsdatabase bevat niet voor elk product gegevens. Er wordt geen prijs verzonnen. Vergelijk hieronder zelf actuele winkel- en tweedehandsresultaten of vul de waarde handmatig in.|No recent prices found for this barcode. The public price database does not cover every product. Compare current shop and second-hand results below or enter the value yourself.|Keine aktuellen Preise für diesen Barcode gefunden. Die öffentliche Preisdatenbank enthält nicht jedes Produkt. Vergleiche unten selbst aktuelle Laden- und Gebrauchtpreise oder gib den Wert selbst ein.|Aucun prix récent trouvé pour ce code-barres. La base publique ne couvre pas tous les produits. Comparez ci-dessous les prix actuels en magasin et d’occasion ou saisissez la valeur vous-même.|未找到该条形码的最近价格。公共价格数据库并未涵盖所有产品。您可以在下方自行比较新品和二手价格，或手动输入价值。
Voorwerp bewerken|Edit item|Gegenstand bearbeiten|Modifier l’objet|编辑物品
Vul de eigenschappen van dit voorwerp in. Velden die je niet weet, kun je leeg laten.|Enter the details of this item. You can leave fields empty if you do not know them.|Gib die Eigenschaften dieses Gegenstands ein. Felder, die du nicht weißt, kannst du leer lassen.|Saisissez les caractéristiques de cet objet. Laissez vides les champs que vous ne connaissez pas.|填写该物品的信息，不确定的可以留空。
Is het een boek?|Is it a book?|Ist es ein Buch?|Est-ce un livre ?|是图书吗？
Zoek op titel, schrijver of ISBN|Search by title, author or ISBN|Nach Titel, Autor oder ISBN suchen|Chercher par titre, auteur ou ISBN|按书名、作者或 ISBN 搜索
Categorie|Category|Kategorie|Catégorie|类别
Merk|Brand|Marke|Marque|品牌
Model|Model|Modell|Modèle|型号
Model / type|Model / type|Modell / Typ|Modèle / type|型号 / 类型
Merk / model|Brand / model|Marke / Modell|Marque / modèle|品牌 / 型号
Serienummer|Serial number|Seriennummer|Numéro de série|序列号
Opslaglocatie|Storage location|Lagerort|Emplacement de rangement|存放位置
Geschatte waarde (€)|Estimated value (€)|Geschätzter Wert (€)|Valeur estimée (€)|估计价值（€）
Bijv. 12,50|E.g. 12.50|z. B. 12,50|Ex. 12,50|例如 12.50
Houdbaar tot|Use by|Haltbar bis|À consommer avant|有效期至
EAN / barcode|EAN / barcode|EAN / Barcode|EAN / code-barres|EAN / 条形码
EAN opzoeken|Look up EAN|EAN suchen|Chercher l’EAN|查询 EAN
Boek opzoeken|Look up book|Buch suchen|Chercher le livre|查询图书
Schrijver / auteur|Author|Autor|Auteur|作者
Schrijver|Author|Autor|Auteur|作者
Omschrijving|Description|Beschreibung|Description|描述
Voorwerp toevoegen|Add item|Gegenstand hinzufügen|Ajouter un objet|添加物品
Voorwerp niet gevonden.|Item not found.|Gegenstand nicht gefunden.|Objet introuvable.|未找到物品。
Geschatte waarde|Estimated value|Geschätzter Wert|Valeur estimée|估计价值
Geschatte waarde per stuk|Estimated value each|Geschätzter Wert pro Stück|Valeur estimée par pièce|单件估计价值
Geschatte waarde totaal|Total estimated value|Geschätzter Gesamtwert|Valeur totale estimée|估计总价值
Geschatte waarde per stuk (EUR)|Estimated value each (EUR)|Geschätzter Wert pro Stück (EUR)|Valeur estimée par pièce (EUR)|单件估计价值 (EUR)
Geschatte waarde totaal (EUR)|Total estimated value (EUR)|Geschätzter Gesamtwert (EUR)|Valeur totale estimée (EUR)|估计总价值 (EUR)
Bij verdeling toegewezen aan|Assigned in division to|Bei Teilung zugewiesen an|Attribué lors du partage à|分割时分配给
Doos|Box|Karton|Carton|箱子
Uitgeleend aan|Lent to|Verliehen an|Prêté à|借给
Uitgeleend op|Lent on|Verliehen am|Prêté le|借出日期
Handleidingen|Manuals|Anleitungen|Modes d’emploi|说明书
Voorwerp verplaatsen|Move item|Gegenstand verschieben|Déplacer l’objet|移动物品
QR-code|QR code|QR-Code|Code QR|二维码
Toegewezen aan|Assigned to|Zugewiesen an|Attribué à|分配给
Aantal handleidingen|Number of manuals|Anzahl Anleitungen|Nombre de modes d’emploi|说明书数量
Inventaris geëxporteerd als CSV.|Inventory exported as CSV.|Inventar als CSV exportiert.|Inventaire exporté en CSV.|清单已导出为 CSV。
Voorwerp|Item|Gegenstand|Objet|物品
Openen|Open|Öffnen|Ouvrir|打开
Bewaar apparaat-handleidingen bij het bijbehorende voorwerp.|Keep manuals together with the item they belong to.|Bewahre Anleitungen beim passenden Gegenstand auf.|Conservez les modes d’emploi avec l’objet correspondant.|将说明书与对应物品保存在一起。
Bij welk voorwerp hoort de handleiding?|Which item does the manual belong to?|Zu welchem Gegenstand gehört die Anleitung?|À quel objet correspond ce mode d’emploi ?|说明书属于哪件物品？
Kies een voorwerp|Choose an item|Wähle einen Gegenstand|Choisissez un objet|选择物品
Titel (optioneel)|Title (optional)|Titel (optional)|Titre (facultatif)|标题（可选）
Bijvoorbeeld gebruikershandleiding wasmachine|For example washing machine user manual|Zum Beispiel Bedienungsanleitung Waschmaschine|Par exemple mode d’emploi du lave-linge|例如：洗衣机使用说明书
Bestand|File|Datei|Fichier|文件
PDF, afbeelding of Word-document van maximaal 20 MB. Bestanden zijn alleen zichtbaar voor leden van je huishouden.|PDF, image or Word document up to 20 MB. Files are only visible to members of your household.|PDF, Bild oder Word-Dokument bis 20 MB. Dateien sind nur für Mitglieder deines Haushalts sichtbar.|PDF, image ou document Word de 20 Mo maximum. Les fichiers ne sont visibles que par les membres de votre foyer.|PDF、图片或 Word 文档，最大 20 MB。文件仅对家庭成员可见。
Handleiding opslaan|Save manual|Anleitung speichern|Enregistrer le mode d’emploi|保存说明书
Uploaden…|Uploading…|Hochladen…|Envoi…|上传中…
Opgeslagen handleidingen|Saved manuals|Gespeicherte Anleitungen|Modes d’emploi enregistrés|已保存的说明书
Er zijn nog geen handleidingen opgeslagen.|No manuals saved yet.|Es sind noch keine Anleitungen gespeichert.|Aucun mode d’emploi enregistré.|暂无说明书。
Handleiding openen lukt niet.|The manual could not be opened.|Die Anleitung konnte nicht geöffnet werden.|Impossible d’ouvrir le mode d’emploi.|无法打开说明书。
Weet je zeker dat je deze handleiding wilt verwijderen?|Are you sure you want to delete this manual?|Möchtest du diese Anleitung wirklich löschen?|Voulez-vous vraiment supprimer ce mode d’emploi ?|确定要删除此说明书吗？
Handleiding verwijderen lukt niet.|The manual could not be deleted.|Die Anleitung konnte nicht gelöscht werden.|Impossible de supprimer le mode d’emploi.|无法删除说明书。
Handleiding verwijderd.|Manual deleted.|Anleitung gelöscht.|Mode d’emploi supprimé.|说明书已删除。
Handleiding opslaan lukt niet.|The manual could not be saved.|Die Anleitung konnte nicht gespeichert werden.|Impossible d’enregistrer le mode d’emploi.|无法保存说明书。
Handleiding opgeslagen.|Manual saved.|Anleitung gespeichert.|Mode d’emploi enregistré.|说明书已保存。
Waarde ingevuld. Sla het voorwerp op om deze waarde te bewaren.|Value filled in. Save the item to keep it.|Wert eingetragen. Speichere den Gegenstand, um ihn zu behalten.|Valeur saisie. Enregistrez l’objet pour la conserver.|已填入价值，请保存物品以保留。
Vul een naam in.|Enter a name.|Gib einen Namen ein.|Saisissez un nom.|请输入名称。
Vul een geldige waarde in, bijvoorbeeld 12,50.|Enter a valid value, for example 12.50.|Gib einen gültigen Wert ein, zum Beispiel 12,50.|Saisissez une valeur valide, par exemple 12,50.|请输入有效金额，例如 12.50。
Opslaan lukt niet. Controleer of de database-uitbreiding is uitgevoerd.|Saving failed. Please try again.|Speichern fehlgeschlagen. Bitte versuche es erneut.|L’enregistrement a échoué. Réessayez.|保存失败，请重试。
Voorwerp bijgewerkt.|Item updated.|Gegenstand aktualisiert.|Objet mis à jour.|物品已更新。
Voorwerp toegevoegd.|Item added.|Gegenstand hinzugefügt.|Objet ajouté.|物品已添加。
Verplaatsen lukt niet.|Moving failed.|Verschieben fehlgeschlagen.|Le déplacement a échoué.|移动失败。
Voorwerp verplaatst.|Item moved.|Gegenstand verschoben.|Objet déplacé.|物品已移动。
De handleidingen konden niet allemaal worden verwijderd. Het voorwerp is behouden.|Not all manuals could be deleted. The item has been kept.|Nicht alle Anleitungen konnten gelöscht werden. Der Gegenstand bleibt erhalten.|Tous les modes d’emploi n’ont pas pu être supprimés. L’objet a été conservé.|部分说明书无法删除，物品已保留。
Voorwerp en bijbehorende handleidingen verwijderd.|Item and its manuals deleted.|Gegenstand und zugehörige Anleitungen gelöscht.|Objet et modes d’emploi supprimés.|物品及其说明书已删除。
Nieuwe locatie|New location|Neuer Ort|Nouvel emplacement|新位置
Waar liggen je spullen?|Where are your things?|Wo liegen deine Sachen?|Où sont vos affaires ?|您的物品放在哪里？
Nog geen locaties|No locations yet|Noch keine Orte|Pas encore d’emplacements|暂无位置
Maak je eerste locatie aan, bijvoorbeeld Garage – Kast 1.|Create your first location, for example Garage – Cabinet 1.|Lege deinen ersten Ort an, zum Beispiel Garage – Schrank 1.|Créez votre premier emplacement, par exemple Garage – Armoire 1.|创建第一个位置，例如：车库 – 1号柜。
Deze EAN-barcode klopt niet. Controleer de cijfers.|This EAN barcode is not correct. Check the digits.|Dieser EAN-Barcode stimmt nicht. Prüfe die Ziffern.|Ce code EAN est incorrect. Vérifiez les chiffres.|该 EAN 条形码不正确，请检查数字。
Vul een geldige EAN-barcode in.|Enter a valid EAN barcode.|Gib einen gültigen EAN-Barcode ein.|Saisissez un code EAN valide.|请输入有效的 EAN 条形码。
Productgegevens ophalen…|Retrieving product details…|Produktdaten werden abgerufen…|Récupération des données produit…|正在获取产品信息…
Deze barcode staat niet in de openbare productcatalogi. Vul de eigenschappen handmatig in.|This barcode is not in the public product catalogues. Enter the details yourself.|Dieser Barcode steht nicht in den öffentlichen Produktkatalogen. Gib die Eigenschaften selbst ein.|Ce code-barres ne figure pas dans les catalogues publics. Saisissez les caractéristiques vous-même.|公共产品目录中没有该条形码，请手动填写。
De productcatalogi zijn nu niet bereikbaar. Probeer het later opnieuw of vul de gegevens zelf in.|The product catalogues cannot be reached right now. Try again later or enter the details yourself.|Die Produktkataloge sind gerade nicht erreichbar. Versuche es später erneut oder gib die Daten selbst ein.|Les catalogues de produits sont injoignables. Réessayez plus tard ou saisissez les données vous-même.|目前无法连接产品目录，请稍后重试或手动填写。
Inhoud|Contents|Inhalt|Contenu|内容
Uitgever|Publisher|Verlag|Éditeur|出版社
Jaar|Year|Jahr|Année|年份
Boek|Book|Buch|Livre|图书
Dit ISBN klopt niet. Controleer de cijfers.|This ISBN is not correct. Check the digits.|Diese ISBN stimmt nicht. Prüfe die Ziffern.|Cet ISBN est incorrect. Vérifiez les chiffres.|该 ISBN 不正确，请检查数字。
Vul een geldig ISBN-10 of ISBN-13 in.|Enter a valid ISBN-10 or ISBN-13.|Gib eine gültige ISBN-10 oder ISBN-13 ein.|Saisissez un ISBN-10 ou ISBN-13 valide.|请输入有效的 ISBN-10 或 ISBN-13。
Boekgegevens zoeken…|Looking up book details…|Buchdaten werden gesucht…|Recherche des données du livre…|正在查找图书信息…
Geen boek met dit ISBN gevonden bij Google Books of Open Library. Vul de gegevens handmatig in.|No book with this ISBN found at Google Books or Open Library. Enter the details yourself.|Kein Buch mit dieser ISBN bei Google Books oder Open Library gefunden. Gib die Daten selbst ein.|Aucun livre avec cet ISBN chez Google Books ou Open Library. Saisissez les données vous-même.|Google 图书和 Open Library 中没有该 ISBN 的图书，请手动填写。
De boekencatalogi zijn nu niet bereikbaar. Probeer het later opnieuw of vul de gegevens zelf in.|The book catalogues cannot be reached right now. Try again later or enter the details yourself.|Die Buchkataloge sind gerade nicht erreichbar. Versuche es später erneut oder gib die Daten selbst ein.|Les catalogues de livres sont injoignables. Réessayez plus tard ou saisissez les données vous-même.|目前无法连接图书目录，请稍后重试或手动填写。
Boek zoeken|Find a book|Buch suchen|Chercher un livre|搜索图书
Vul in wat je weet. Eén veld is genoeg.|Enter what you know. One field is enough.|Gib ein, was du weißt. Ein Feld genügt.|Saisissez ce que vous savez. Un seul champ suffit.|填写您知道的信息，一项即可。
Titel|Title|Titel|Titre|书名
Vul een titel, schrijver of ISBN in.|Enter a title, author or ISBN.|Gib einen Titel, Autor oder eine ISBN ein.|Saisissez un titre, un auteur ou un ISBN.|请输入书名、作者或 ISBN。
Boeken zoeken…|Searching books…|Bücher werden gesucht…|Recherche de livres…|正在搜索图书…
Kies je boek. Let op het ISBN: van één titel bestaan vaak meer uitgaven.|Choose your book. Check the ISBN: one title often has several editions.|Wähle dein Buch. Achte auf die ISBN: Von einem Titel gibt es oft mehrere Ausgaben.|Choisissez votre livre. Vérifiez l’ISBN : un titre a souvent plusieurs éditions.|请选择图书。注意核对 ISBN：同一书名常有多个版本。
Niets gevonden. Probeer minder woorden of voeg het boek handmatig toe.|Nothing found. Try fewer words or add the book yourself.|Nichts gefunden. Versuche weniger Wörter oder füge das Buch selbst hinzu.|Aucun résultat. Essayez moins de mots ou ajoutez le livre vous-même.|未找到结果。请减少关键词或手动添加。
De boekencatalogi zijn nu niet bereikbaar. Probeer het later opnieuw.|The book catalogues cannot be reached right now. Try again later.|Die Buchkataloge sind gerade nicht erreichbar. Versuche es später erneut.|Les catalogues de livres sont injoignables. Réessayez plus tard.|目前无法连接图书目录，请稍后重试。
Schrijver onbekend|Author unknown|Autor unbekannt|Auteur inconnu|作者未知
Gegevens aanpassen|Edit details|Daten bearbeiten|Modifier les données|编辑资料
Profielfoto|Profile photo|Profilbild|Photo de profil|头像
Profielfoto wijzigen|Change profile photo|Profilbild ändern|Changer la photo de profil|更换头像
Gebruikersnaam|Username|Benutzername|Nom d’utilisateur|用户名
Voornaam|First name|Vorname|Prénom|名
Tussenvoegsel|Name prefix|Namenszusatz|Particule|姓氏前缀
Achternaam|Last name|Nachname|Nom de famille|姓
Telefoonnummer|Phone number|Telefonnummer|Numéro de téléphone|电话号码
Geboortedatum|Date of birth|Geburtsdatum|Date de naissance|出生日期
Accountgegevens|Account details|Kontodaten|Données du compte|账户信息
Persoonlijke gegevens|Personal details|Persönliche Daten|Données personnelles|个人信息
Terug naar instellingen|Back to settings|Zurück zu den Einstellungen|Retour aux réglages|返回设置
De ZXing-scanner is geladen, maar niet beschikbaar.|The ZXing scanner has loaded but is not available.|Der ZXing-Scanner wurde geladen, ist aber nicht verfügbar.|Le scanner ZXing est chargé mais indisponible.|ZXing 扫描器已加载但不可用。
De compatibiliteitsscanner kon niet worden geladen. Controleer je internetverbinding.|The backup scanner could not be loaded. Check your internet connection.|Der Ersatzscanner konnte nicht geladen werden. Prüfe deine Internetverbindung.|Le scanner de secours n’a pas pu être chargé. Vérifiez votre connexion.|无法加载备用扫描器，请检查网络连接。
Scan QR-codes, productbarcodes en boeken rechtstreeks met je camera.|Scan QR codes, product barcodes and books directly with your camera.|Scanne QR-Codes, Produktbarcodes und Bücher direkt mit deiner Kamera.|Scannez codes QR, codes-barres et livres directement avec votre caméra.|直接用相机扫描二维码、商品条形码和图书。
Thuisinventaris scanner|Thuisinventaris scanner|Thuisinventaris-Scanner|Scanner Thuisinventaris|Thuisinventaris 扫描器
QR, EAN en ISBN|QR, EAN and ISBN|QR, EAN und ISBN|QR, EAN et ISBN|二维码、EAN 和 ISBN
Camera staat uit|Camera is off|Kamera ist aus|La caméra est éteinte|相机已关闭
Druk op Camera starten om een barcode te scannen.|Press Start camera to scan a barcode.|Tippe auf Kamera starten, um einen Barcode zu scannen.|Appuyez sur Démarrer la caméra pour scanner un code-barres.|点击“启动相机”扫描条形码。
De scanner gebruikt waar mogelijk de ingebouwde scanner van je browser en anders ZXing.|The scanner uses your browser’s built-in scanner where possible, and ZXing otherwise.|Der Scanner nutzt wenn möglich den eingebauten Scanner deines Browsers, sonst ZXing.|Le scanner utilise si possible celui de votre navigateur, sinon ZXing.|优先使用浏览器内置扫描器，否则使用 ZXing。
Camera starten|Start camera|Kamera starten|Démarrer la caméra|启动相机
Stoppen|Stop|Stoppen|Arrêter|停止
Zaklamp aan|Torch on|Taschenlampe an|Allumer la lampe|打开手电筒
Zaklamp uit|Torch off|Taschenlampe aus|Éteindre la lampe|关闭手电筒
Camera wisselen|Switch camera|Kamera wechseln|Changer de caméra|切换相机
Camera-zoom|Camera zoom|Kamera-Zoom|Zoom de la caméra|相机缩放
Of scan een foto|Or scan a photo|Oder scanne ein Foto|Ou scannez une photo|或扫描照片
Kies een foto van een barcode|Choose a photo of a barcode|Wähle ein Foto eines Barcodes|Choisissez une photo d’un code-barres|选择条形码照片
Of voer de code handmatig in|Or enter the code yourself|Oder gib den Code selbst ein|Ou saisissez le code vous-même|或手动输入代码
QR-code, EAN of ISBN|QR code, EAN or ISBN|QR-Code, EAN oder ISBN|Code QR, EAN ou ISBN|二维码、EAN 或 ISBN
Bijvoorbeeld 8712345678901|For example 8712345678901|Zum Beispiel 8712345678901|Par exemple 8712345678901|例如 8712345678901
Code verwerken|Process code|Code verarbeiten|Traiter le code|处理代码
Geen barcode op je boek?|No barcode on your book?|Kein Barcode auf deinem Buch?|Pas de code-barres sur votre livre ?|图书上没有条形码？
Boek zoeken op titel of schrijver|Find a book by title or author|Buch nach Titel oder Autor suchen|Chercher un livre par titre ou auteur|按书名或作者搜索
Houd de volledige barcode in beeld, recht voor de camera en met voldoende licht. De scanner probeert automatisch opnieuw scherp te stellen.|Keep the whole barcode in view, straight in front of the camera and with enough light. The scanner refocuses automatically.|Halte den ganzen Barcode gerade vor die Kamera und sorge für genug Licht. Der Scanner stellt automatisch neu scharf.|Gardez le code-barres entier dans le cadre, bien droit et avec assez de lumière. Le scanner refait la mise au point automatiquement.|请将完整条形码正对相机并保证光线充足，扫描器会自动重新对焦。
Geen code ingevoerd|No code entered|Kein Code eingegeben|Aucun code saisi|未输入代码
Vul een QR-code, EAN of ISBN in.|Enter a QR code, EAN or ISBN.|Gib einen QR-Code, eine EAN oder ISBN ein.|Saisissez un code QR, EAN ou ISBN.|请输入二维码、EAN 或 ISBN。
Wacht op een code.|Waiting for a code.|Warte auf einen Code.|En attente d’un code.|等待代码。
Boek al in je inventaris|Book already in your inventory|Buch bereits in deinem Inventar|Livre déjà dans votre inventaire|图书已在清单中
Boekscanner niet beschikbaar|Book scanner not available|Buchscanner nicht verfügbar|Scanner de livres indisponible|图书扫描器不可用
Vernieuw de pagina en probeer opnieuw.|Refresh the page and try again.|Lade die Seite neu und versuche es erneut.|Actualisez la page et réessayez.|请刷新页面后重试。
De boekfunctie kon niet worden geladen.|The book function could not be loaded.|Die Buchfunktion konnte nicht geladen werden.|La fonction livres n’a pas pu être chargée.|无法加载图书功能。
Boekformulier niet geopend|Book form not opened|Buchformular nicht geöffnet|Formulaire livre non ouvert|未打开图书表单
Maak eerst een opslaglocatie aan en probeer opnieuw.|Create a storage location first and try again.|Lege zuerst einen Lagerort an und versuche es erneut.|Créez d’abord un emplacement puis réessayez.|请先创建存放位置再重试。
Controleer de boekgegevens en vul ontbrekende gegevens aan.|Check the book details and add what is missing.|Prüfe die Buchdaten und ergänze Fehlendes.|Vérifiez les données du livre et complétez-les.|请核对图书信息并补充缺失内容。
Boek herkend|Book recognised|Buch erkannt|Livre reconnu|已识别图书
ISBN gelezen, boek niet gevonden|ISBN read, book not found|ISBN gelesen, Buch nicht gefunden|ISBN lu, livre introuvable|已读取 ISBN，但未找到图书
Boek herkend. Controleer de gegevens in het formulier.|Book recognised. Check the details in the form.|Buch erkannt. Prüfe die Daten im Formular.|Livre reconnu. Vérifiez les données du formulaire.|已识别图书，请核对表单中的信息。
ISBN gelezen, maar geen boekrecord gevonden.|ISBN read, but no book record found.|ISBN gelesen, aber kein Bucheintrag gefunden.|ISBN lu, mais aucune fiche trouvée.|已读取 ISBN，但没有找到图书记录。
Product al in je inventaris|Product already in your inventory|Produkt bereits in deinem Inventar|Produit déjà dans votre inventaire|产品已在清单中
Productscanner niet beschikbaar|Product scanner not available|Produktscanner nicht verfügbar|Scanner de produits indisponible|产品扫描器不可用
De productfunctie kon niet worden geladen.|The product function could not be loaded.|Die Produktfunktion konnte nicht geladen werden.|La fonction produits n’a pas pu être chargée.|无法加载产品功能。
Productformulier niet geopend|Product form not opened|Produktformular nicht geöffnet|Formulaire produit non ouvert|未打开产品表单
Vul de productgegevens handmatig in.|Enter the product details yourself.|Gib die Produktdaten selbst ein.|Saisissez les données du produit vous-même.|请手动填写产品信息。
Product herkend|Product recognised|Produkt erkannt|Produit reconnu|已识别产品
Barcode gelezen, product niet gevonden|Barcode read, product not found|Barcode gelesen, Produkt nicht gefunden|Code-barres lu, produit introuvable|已读取条形码，但未找到产品
Product herkend. Controleer de gegevens in het formulier.|Product recognised. Check the details in the form.|Produkt erkannt. Prüfe die Daten im Formular.|Produit reconnu. Vérifiez les données du formulaire.|已识别产品，请核对表单中的信息。
Barcode gelezen, maar geen productrecord gevonden. Je kunt het product zelf invoeren.|Barcode read, but no product record found. You can enter the product yourself.|Barcode gelesen, aber kein Produkteintrag gefunden. Du kannst das Produkt selbst eingeben.|Code-barres lu, mais aucune fiche trouvée. Vous pouvez saisir le produit vous-même.|已读取条形码，但没有产品记录，您可以自行填写。
Voorwerp gevonden|Item found|Gegenstand gefunden|Objet trouvé|已找到物品
Eigen QR-code herkend.|Your own QR code recognised.|Eigener QR-Code erkannt.|Votre code QR est reconnu.|已识别您的二维码。
QR-code gelezen, maar niet bekend|QR code read, but unknown|QR-Code gelesen, aber unbekannt|Code QR lu, mais inconnu|已读取二维码，但无法识别
Deze code hoort nog niet bij een voorwerp in jouw inventaris. Voeg eerst een voorwerp toe of controleer de code.|This code does not belong to an item in your inventory yet. Add an item first or check the code.|Dieser Code gehört noch zu keinem Gegenstand in deinem Inventar. Füge zuerst einen hinzu oder prüfe den Code.|Ce code ne correspond à aucun objet de votre inventaire. Ajoutez d’abord un objet ou vérifiez le code.|该代码尚未对应清单中的任何物品。请先添加物品或检查代码。
QR-code gelezen, maar niet gekoppeld aan je inventaris.|QR code read, but not linked to your inventory.|QR-Code gelesen, aber nicht mit deinem Inventar verknüpft.|Code QR lu, mais non lié à votre inventaire.|已读取二维码，但未关联到您的清单。
Doos niet gevonden|Box not found|Karton nicht gefunden|Carton introuvable|未找到箱子
Deze doos bestaat niet meer of hoort bij een andere familie.|This box no longer exists or belongs to another family.|Diesen Karton gibt es nicht mehr oder er gehört zu einer anderen Familie.|Ce carton n’existe plus ou appartient à une autre famille.|该箱子已不存在或属于其他家庭。
QR-code van een onbekende doos gelezen.|QR code of an unknown box read.|QR-Code eines unbekannten Kartons gelesen.|Code QR d’un carton inconnu.|读取到未知箱子的二维码。
Geen camera beschikbaar.|No camera available.|Keine Kamera verfügbar.|Aucune caméra disponible.|没有可用的相机。
De camera geeft geen beeld. Controleer of een andere app de camera gebruikt.|The camera shows no image. Check whether another app is using it.|Die Kamera liefert kein Bild. Prüfe, ob eine andere App sie verwendet.|La caméra n’affiche rien. Vérifiez si une autre application l’utilise.|相机没有画面，请检查是否被其他应用占用。
Code gelezen|Code read|Code gelesen|Code lu|已读取代码
Code gelezen. Herkenning wordt verwerkt…|Code read. Processing…|Code gelesen. Wird verarbeitet…|Code lu. Traitement…|已读取代码，正在处理…
Code gelezen, verwerken mislukt|Code read, processing failed|Code gelesen, Verarbeitung fehlgeschlagen|Code lu, échec du traitement|已读取代码，但处理失败
De code is wel gelezen, maar kon niet worden verwerkt. Probeer het opnieuw of voer de code handmatig in.|The code was read but could not be processed. Try again or enter it yourself.|Der Code wurde gelesen, konnte aber nicht verarbeitet werden. Versuche es erneut oder gib ihn selbst ein.|Le code a été lu mais n’a pas pu être traité. Réessayez ou saisissez-le vous-même.|代码已读取但无法处理，请重试或手动输入。
De code is gelezen, maar verwerken is niet gelukt.|The code was read, but processing failed.|Der Code wurde gelesen, aber die Verarbeitung ist fehlgeschlagen.|Le code a été lu, mais le traitement a échoué.|代码已读取，但处理失败。
Aan het scannen… houd de volledige barcode in beeld en beweeg rustig tot hij scherp is.|Scanning… keep the whole barcode in view and move slowly until it is sharp.|Scannen… halte den ganzen Barcode im Bild und bewege dich langsam, bis er scharf ist.|Analyse… gardez le code-barres entier dans le cadre et bougez doucement jusqu’à ce qu’il soit net.|正在扫描…请将完整条形码置于画面中，缓慢移动直到清晰。
De compatibiliteitsscanner wordt gestart…|Starting the backup scanner…|Der Ersatzscanner wird gestartet…|Démarrage du scanner de secours…|正在启动备用扫描器…
Scanner actief · ZXing compatibiliteitsscanner. Richt de camera op een barcode.|Scanner active · ZXing. Point the camera at a barcode.|Scanner aktiv · ZXing. Richte die Kamera auf einen Barcode.|Scanner actif · ZXing. Pointez la caméra vers un code-barres.|扫描器已启动 · ZXing。请将相机对准条形码。
Scanner actief · ingebouwde scanner. Houd de volledige barcode scherp in beeld.|Scanner active · built-in scanner. Keep the whole barcode sharp and in view.|Scanner aktiv · eingebauter Scanner. Halte den ganzen Barcode scharf im Bild.|Scanner actif · scanner intégré. Gardez le code-barres entier et net dans le cadre.|扫描器已启动 · 内置扫描器。请保持完整条形码清晰可见。
De compatibiliteitsscanner kon niet starten.|The backup scanner could not start.|Der Ersatzscanner konnte nicht gestartet werden.|Le scanner de secours n’a pas pu démarrer.|无法启动备用扫描器。
De ingebouwde scanner gaf geen bruikbaar beeld. Er wordt automatisch overgeschakeld naar ZXing…|The built-in scanner gave no usable result. Switching to ZXing…|Der eingebaute Scanner lieferte kein brauchbares Ergebnis. Es wird zu ZXing gewechselt…|Le scanner intégré n’a rien donné. Passage à ZXing…|内置扫描器无有效结果，正在切换到 ZXing…
Nog geen code herkend. De tweede scanner probeert het nu…|No code recognised yet. The second scanner is trying now…|Noch kein Code erkannt. Der zweite Scanner versucht es jetzt…|Aucun code reconnu. Le second scanner essaie…|尚未识别到代码，正在尝试第二个扫描器…
Camera scannen werkt alleen via een beveiligde HTTPS-verbinding. Open de officiële website en probeer opnieuw.|Camera scanning only works over a secure HTTPS connection. Open the official website and try again.|Scannen mit der Kamera geht nur über eine sichere HTTPS-Verbindung. Öffne die offizielle Website und versuche es erneut.|Le scan par caméra ne fonctionne qu’en HTTPS. Ouvrez le site officiel et réessayez.|相机扫描需要安全的 HTTPS 连接，请打开官方网站后重试。
De camera kon niet starten. Controleer de cameratoestemming.|The camera could not start. Check the camera permission.|Die Kamera konnte nicht gestartet werden. Prüfe die Kameraberechtigung.|La caméra n’a pas pu démarrer. Vérifiez l’autorisation.|无法启动相机，请检查相机权限。
Geen cameratoegang. Sta cameragebruik toe voor Thuisinventaris in de browserinstellingen en probeer opnieuw.|No camera access. Allow camera use for Thuisinventaris in your browser settings and try again.|Kein Kamerazugriff. Erlaube Thuisinventaris die Kamera in den Browsereinstellungen und versuche es erneut.|Pas d’accès à la caméra. Autorisez-la pour Thuisinventaris dans les réglages du navigateur et réessayez.|没有相机权限。请在浏览器设置中允许 Thuisinventaris 使用相机后重试。
Er is geen camera gevonden op dit apparaat.|No camera was found on this device.|Auf diesem Gerät wurde keine Kamera gefunden.|Aucune caméra trouvée sur cet appareil.|此设备上未找到相机。
De camera is al in gebruik door een andere app of browserpagina. Sluit die app en probeer opnieuw.|The camera is already in use by another app or browser tab. Close it and try again.|Die Kamera wird bereits von einer anderen App oder Browserseite verwendet. Schließe sie und versuche es erneut.|La caméra est déjà utilisée par une autre application ou un autre onglet. Fermez-le et réessayez.|相机正被其他应用或网页使用，请关闭后重试。
Deze camera ondersteunt de gevraagde instellingen niet. Probeer een andere camera.|This camera does not support the requested settings. Try another camera.|Diese Kamera unterstützt die Einstellungen nicht. Versuche eine andere Kamera.|Cette caméra ne prend pas en charge ces réglages. Essayez-en une autre.|该相机不支持所需设置，请尝试其他相机。
Camera starten lukt niet. Controleer de cameratoestemming en probeer opnieuw.|Starting the camera failed. Check the camera permission and try again.|Die Kamera konnte nicht gestartet werden. Prüfe die Berechtigung und versuche es erneut.|Impossible de démarrer la caméra. Vérifiez l’autorisation et réessayez.|无法启动相机，请检查权限后重试。
Deze browser biedt geen cameratoegang. Gebruik een recente browser via HTTPS.|This browser does not offer camera access. Use a recent browser over HTTPS.|Dieser Browser bietet keinen Kamerazugriff. Verwende einen aktuellen Browser über HTTPS.|Ce navigateur ne donne pas accès à la caméra. Utilisez un navigateur récent en HTTPS.|此浏览器不支持相机，请使用较新的浏览器并通过 HTTPS 访问。
Camera en scanner starten…|Starting camera and scanner…|Kamera und Scanner werden gestartet…|Démarrage de la caméra et du scanner…|正在启动相机和扫描器…
Camera openen en beste scanner kiezen…|Opening camera and choosing the best scanner…|Kamera wird geöffnet und der beste Scanner gewählt…|Ouverture de la caméra et choix du scanner…|正在打开相机并选择最佳扫描器…
Compatibiliteitsscanner laden…|Loading backup scanner…|Ersatzscanner wird geladen…|Chargement du scanner de secours…|正在加载备用扫描器…
Scanner actief · ingebouwde scanner. Richt de camera op een QR-code of barcode.|Scanner active · built-in scanner. Point the camera at a QR code or barcode.|Scanner aktiv · eingebauter Scanner. Richte die Kamera auf einen QR-Code oder Barcode.|Scanner actif · scanner intégré. Pointez la caméra vers un code QR ou un code-barres.|扫描器已启动 · 内置扫描器。请将相机对准二维码或条形码。
Scanner actief · ZXing herkent QR, EAN, UPC en andere gangbare barcodes.|Scanner active · ZXing recognises QR, EAN, UPC and other common barcodes.|Scanner aktiv · ZXing erkennt QR, EAN, UPC und andere gängige Barcodes.|Scanner actif · ZXing reconnaît QR, EAN, UPC et d’autres codes courants.|扫描器已启动 · ZXing 可识别二维码、EAN、UPC 等常见条码。
Opnieuw proberen|Try again|Erneut versuchen|Réessayer|重试
De zaklamp wordt niet ondersteund door deze camera.|This camera does not support the torch.|Diese Kamera unterstützt die Taschenlampe nicht.|Cette caméra ne prend pas en charge la lampe.|该相机不支持手电筒。
Achtercamera openen…|Opening rear camera…|Rückkamera wird geöffnet…|Ouverture de la caméra arrière…|正在打开后置相机…
Camera aan de voorkant openen…|Opening front camera…|Frontkamera wird geöffnet…|Ouverture de la caméra avant…|正在打开前置相机…
Inzoomen wordt niet ondersteund door deze camera.|This camera does not support zooming.|Diese Kamera unterstützt keinen Zoom.|Cette caméra ne prend pas en charge le zoom.|该相机不支持缩放。
Geen afbeelding gekozen|No image chosen|Kein Bild gewählt|Aucune image choisie|未选择图片
Kies een foto waarop de QR-code of barcode zichtbaar is.|Choose a photo that shows the QR code or barcode.|Wähle ein Foto, auf dem der QR-Code oder Barcode zu sehen ist.|Choisissez une photo où le code QR ou le code-barres est visible.|请选择能看清二维码或条形码的照片。
Barcode in de foto zoeken…|Looking for a barcode in the photo…|Barcode im Foto wird gesucht…|Recherche d’un code-barres dans la photo…|正在照片中查找条形码…
Barcode op foto gelezen|Barcode read from photo|Barcode vom Foto gelesen|Code-barres lu sur la photo|已从照片读取条形码
De code is gevonden. Gegevens worden opgezocht…|The code was found. Looking up details…|Der Code wurde gefunden. Daten werden gesucht…|Le code a été trouvé. Recherche des données…|已找到代码，正在查询信息…
Maak een nieuwe foto waarop de volledige barcode scherp, recht en goed verlicht zichtbaar is.|Take a new photo with the whole barcode sharp, straight and well lit.|Mache ein neues Foto, auf dem der ganze Barcode scharf, gerade und gut beleuchtet ist.|Prenez une nouvelle photo avec le code-barres entier, net, droit et bien éclairé.|请重新拍照，确保完整条形码清晰、端正且光线充足。
Geen barcode gevonden op deze foto|No barcode found in this photo|Kein Barcode auf diesem Foto gefunden|Aucun code-barres trouvé sur cette photo|照片中未找到条形码
Camera gestopt.|Camera stopped.|Kamera gestoppt.|Caméra arrêtée.|相机已停止。
Exporteren (CSV)|Export (CSV)|Exportieren (CSV)|Exporter (CSV)|导出 (CSV)
Afdrukken|Print|Drucken|Imprimer|打印
Boedel verdelen|Divide estate|Nachlass teilen|Partager les biens|财产分割
Boedelverdeling|Estate division|Nachlassteilung|Partage des biens|财产分割
Sla in deze app al je spullen op.|Keep track of all your things in this app.|Erfasse in dieser App alle deine Sachen.|Répertoriez toutes vos affaires dans cette application.|在此应用中记录您的所有物品。
Zoek op naam, locatie of eigenschap|Search by name, location or detail|Nach Name, Ort oder Eigenschaft suchen|Chercher par nom, emplacement ou détail|按名称、位置或属性搜索
Opbergplekken|Storage places|Lagerplätze|Rangements|存放位置
In balans|Balanced|Ausgeglichen|Équilibré|已平衡
Verdeel de spullen na een overlijden of scheiding en zie wat ieder krijgt.|Divide belongings after a death or divorce and see what everyone receives.|Teile die Sachen nach einem Todesfall oder einer Scheidung auf und sieh, was jeder bekommt.|Partagez les biens après un décès ou un divorce et voyez ce que chacun reçoit.|在亲人去世或离婚后分配物品，并查看每人所得。
Nog niet ingeschakeld|Not enabled yet|Noch nicht aktiviert|Pas encore activé|尚未启用
De beheerder van deze app moet eerst het bestand 20261224_estate_division.sql uitvoeren in Supabase. De uitleg staat in INSTELLEN.md.|The administrator of this app must first run the file 20261224_estate_division.sql in Supabase. See INSTELLEN.md.|Der Betreiber dieser App muss zuerst die Datei 20261224_estate_division.sql in Supabase ausführen. Siehe INSTELLEN.md.|L’administrateur doit d’abord exécuter le fichier 20261224_estate_division.sql dans Supabase. Voir INSTELLEN.md.|管理员需先在 Supabase 中运行 20261224_estate_division.sql，说明见 INSTELLEN.md。
Verdeling laden lukt niet|Loading the division failed|Die Teilung konnte nicht geladen werden|Impossible de charger le partage|无法加载分割数据
Ververs de pagina om het opnieuw te proberen.|Refresh the page to try again.|Lade die Seite neu, um es erneut zu versuchen.|Actualisez la page pour réessayer.|请刷新页面重试。
Persoon toevoegen|Add person|Person hinzufügen|Ajouter une personne|添加人员
Wie verdelen er?|Who is dividing?|Wer teilt?|Qui partage ?|由谁参与分割？
Voeg de erfgenamen of ex-partners toe. Daarna kies je per voorwerp naar wie het gaat.|Add the heirs or former partners. Then choose who gets each item.|Füge die Erben oder Ex-Partner hinzu. Danach wählst du für jeden Gegenstand, wer ihn bekommt.|Ajoutez les héritiers ou ex-conjoints. Choisissez ensuite à qui va chaque objet.|添加继承人或前配偶，然后为每件物品选择归属。
Geen waarde|No value|Kein Wert|Sans valeur|无价值
Nog niet verdeeld|Not divided yet|Noch nicht verteilt|Pas encore attribué|未分配
Verrekening|Settlement|Ausgleich|Compensation|结算
Alleen toegewezen spullen tellen mee. Ga uit van de huidige marktwaarde (wat je er bij verkoop voor krijgt), niet van de nieuwprijs, en spreek samen één waarderingsdatum af. Dit is een rekenhulp, geen juridisch advies. Schulden, geld en het huis zitten er niet in. Alle leden van je familie kunnen deze pagina zien en wijzigen.|Only assigned items count. Use the current market value (what you would get if you sold it), not the price when new, and agree on one valuation date together. This is a calculation aid, not legal advice. Debts, money and the house are not included. All members of your family can view and change this page.|Nur zugewiesene Gegenstände zählen. Geh vom aktuellen Marktwert aus (was du beim Verkauf bekämst), nicht vom Neupreis, und vereinbart gemeinsam einen Stichtag. Das ist eine Rechenhilfe, keine Rechtsberatung. Schulden, Geld und das Haus sind nicht enthalten. Alle Mitglieder deiner Familie können diese Seite sehen und ändern.|Seuls les objets attribués comptent. Partez de la valeur de marché actuelle (ce que rapporterait une vente), pas du prix neuf, et convenez ensemble d’une date d’évaluation. C’est une aide au calcul, pas un conseil juridique. Les dettes, l’argent et la maison ne sont pas inclus. Tous les membres de votre famille peuvent voir et modifier cette page.|只计算已分配的物品。请按当前市场价值（出售可得的金额）而非全新价格计算，并共同约定一个估价日期。这只是计算工具，不构成法律建议。债务、现金和房产不包含在内。所有家庭成员都可以查看和修改此页面。
Filter op verdeling|Filter by division|Nach Teilung filtern|Filtrer par attribution|按分配筛选
Hier staan geen voorwerpen.|There are no items here.|Hier gibt es keine Gegenstände.|Aucun objet ici.|这里没有物品。
Er staan nog geen voorwerpen in je inventaris.|There are no items in your inventory yet.|Dein Inventar enthält noch keine Gegenstände.|Votre inventaire ne contient pas encore d’objets.|您的清单中还没有物品。
Verdeling afdrukken|Print division|Teilung drucken|Imprimer le partage|打印分割表
Terug naar spullen|Back to items|Zurück zu den Gegenständen|Retour aux objets|返回物品
Persoon wijzigen|Change person|Person ändern|Modifier la personne|更改人员
Heeft iedereen recht op evenveel, laat het aandeel dan overal 1. Met 2 krijgt iemand twee keer zoveel als iemand met 1.|If everyone is entitled to the same amount, leave every share at 1. Someone with 2 gets twice as much as someone with 1.|Haben alle gleich viel Anspruch, lass den Anteil überall auf 1. Mit 2 bekommt jemand doppelt so viel wie mit 1.|Si tout le monde a droit à la même part, laissez 1 partout. Avec 2, on reçoit deux fois plus qu’avec 1.|如果每人份额相同，请都保留为 1。份额为 2 的人所得是份额为 1 的两倍。
Aandeel|Share|Anteil|Part|份额
Persoon bijgewerkt.|Person updated.|Person aktualisiert.|Personne mise à jour.|人员已更新。
Persoon toegevoegd.|Person added.|Person hinzugefügt.|Personne ajoutée.|人员已添加。
Persoon verwijderen?|Delete person?|Person löschen?|Supprimer la personne ?|删除人员？
Persoon verwijderd.|Person deleted.|Person gelöscht.|Personne supprimée.|人员已删除。
Waarde totaal|Total value|Gesamtwert|Valeur totale|总价值
Persoon|Person|Person|Personne|人员
Recht op|Entitled to|Anspruch auf|A droit à|应得
Ontvangt aan spullen|Receives in items|Erhält an Gegenständen|Reçoit en objets|所得物品价值
Geen voorwerpen.|No items.|Keine Gegenstände.|Aucun objet.|没有物品。
Akkoord|Agreement|Einverständnis|Accord|同意
Toewijzen lukt niet. Probeer het opnieuw.|Assigning failed. Try again.|Zuweisen fehlgeschlagen. Versuche es erneut.|L’attribution a échoué. Réessayez.|分配失败，请重试。
Dozen|Boxes|Kartons|Cartons|箱子
Nieuwe doos|New box|Neuer Karton|Nouveau carton|新箱子
Dozen zijn nog niet ingeschakeld. De beheerder van deze app moet eerst het bestand 20261225_boxes_and_chat.sql uitvoeren in Supabase.|Boxes are not enabled yet. The administrator of this app must first run the file 20261225_boxes_and_chat.sql in Supabase.|Kartons sind noch nicht aktiviert. Der Betreiber dieser App muss zuerst die Datei 20261225_boxes_and_chat.sql in Supabase ausführen.|Les cartons ne sont pas encore activés. L’administrateur doit d’abord exécuter le fichier 20261225_boxes_and_chat.sql dans Supabase.|箱子功能尚未启用。管理员需先在 Supabase 中运行 20261225_boxes_and_chat.sql。
Dozen laden lukt niet. Ververs de pagina om het opnieuw te proberen.|Loading boxes failed. Refresh the page to try again.|Die Kartons konnten nicht geladen werden. Lade die Seite neu.|Impossible de charger les cartons. Actualisez la page.|无法加载箱子，请刷新页面重试。
Plak een QR-code op een doos en zie met één scan wat erin zit.|Stick a QR code on a box and see what is inside with a single scan.|Klebe einen QR-Code auf einen Karton und sieh mit einem Scan, was drin ist.|Collez un code QR sur un carton et voyez son contenu d’un seul scan.|将二维码贴在箱子上，一扫即知里面有什么。
Nog geen dozen|No boxes yet|Noch keine Kartons|Pas encore de cartons|暂无箱子
Handig bij een verhuizing of voor op zolder.|Handy when moving house or for the attic.|Praktisch beim Umzug oder für den Dachboden.|Pratique pour un déménagement ou le grenier.|搬家或存放阁楼时很方便。
Naar locaties|To locations|Zu den Orten|Vers les emplacements|前往位置
Terug naar locaties|Back to locations|Zurück zu den Orten|Retour aux emplacements|返回位置
Doos bewerken|Edit box|Karton bearbeiten|Modifier le carton|编辑箱子
QR-code van deze doos|QR code of this box|QR-Code dieses Kartons|Code QR de ce carton|该箱子的二维码
Inhoud op het etiket zetten|Print contents on the label|Inhalt auf das Etikett drucken|Afficher le contenu sur l’étiquette|在标签上显示内容
Etiket afdrukken|Print label|Etikett drucken|Imprimer l’étiquette|打印标签
QR-code opslaan|Save QR code|QR-Code speichern|Enregistrer le code QR|保存二维码
QR-code opgeslagen als afbeelding.|QR code saved as an image.|QR-Code als Bild gespeichert.|Code QR enregistré comme image.|二维码已保存为图片。
Deze doos is nog leeg. Kies Doos bewerken om voorwerpen toe te voegen.|This box is still empty. Choose Edit box to add items.|Dieser Karton ist noch leer. Wähle Karton bearbeiten, um Gegenstände hinzuzufügen.|Ce carton est encore vide. Choisissez Modifier le carton pour ajouter des objets.|箱子还是空的，请选择“编辑箱子”添加物品。
Overige informatie|Other information|Weitere Informationen|Autres informations|其他信息
Doos verwijderen|Delete box|Karton löschen|Supprimer le carton|删除箱子
Doos verwijderen?|Delete box?|Karton löschen?|Supprimer le carton ?|删除箱子？
Doos verwijderd.|Box deleted.|Karton gelöscht.|Carton supprimé.|箱子已删除。
De spullen die je aanvinkt, krijgen de locatie van de doos.|The items you tick get the location of the box.|Die angekreuzten Gegenstände erhalten den Ort des Kartons.|Les objets cochés prennent l’emplacement du carton.|勾选的物品将使用箱子所在的位置。
Naam van de doos|Name of the box|Name des Kartons|Nom du carton|箱子名称
Bijvoorbeeld Kerstversiering|For example Christmas decorations|Zum Beispiel Weihnachtsdeko|Par exemple Décorations de Noël|例如：圣诞装饰
Bijvoorbeeld breekbaar, of van wie de spullen zijn|For example fragile, or whose things they are|Zum Beispiel zerbrechlich oder wem die Sachen gehören|Par exemple fragile, ou à qui sont les affaires|例如：易碎，或物品属于谁
Wat zit erin?|What is inside?|Was ist drin?|Que contient-il ?|里面有什么？
Zoek in je spullen|Search your items|Gegenstände durchsuchen|Chercher dans vos objets|搜索您的物品
Doos opslaan|Save box|Karton speichern|Enregistrer le carton|保存箱子
Doos opslaan lukt niet. Probeer het opnieuw.|Saving the box failed. Try again.|Der Karton konnte nicht gespeichert werden. Versuche es erneut.|Impossible d’enregistrer le carton. Réessayez.|无法保存箱子，请重试。
Doos opgeslagen.|Box saved.|Karton gespeichert.|Carton enregistré.|箱子已保存。
Familiechat|Family chat|Familienchat|Discussion familiale|家庭聊天
Familiechat openen|Open family chat|Familienchat öffnen|Ouvrir la discussion familiale|打开家庭聊天
Zichtbaar voor alle leden van je familie.|Visible to all members of your family.|Für alle Mitglieder deiner Familie sichtbar.|Visible par tous les membres de votre famille.|所有家庭成员可见。
Chat sluiten|Close chat|Chat schließen|Fermer la discussion|关闭聊天
Berichten|Messages|Nachrichten|Messages|消息
Bericht|Message|Nachricht|Message|消息
Typ een bericht|Type a message|Nachricht schreiben|Écrivez un message|输入消息
Bericht versturen|Send message|Nachricht senden|Envoyer le message|发送消息
Eerdere berichten laden|Load earlier messages|Frühere Nachrichten laden|Charger les messages précédents|加载更早的消息
Nog geen berichten|No messages yet|Noch keine Nachrichten|Pas encore de messages|暂无消息
Je bent nog het enige lid. Nodig eerst iemand uit via Familie.|You are the only member so far. Invite someone via Family first.|Du bist bisher das einzige Mitglied. Lade zuerst jemanden über Familie ein.|Vous êtes le seul membre. Invitez d’abord quelqu’un via Famille.|目前只有您一位成员，请先通过“家庭”邀请他人。
Stuur het eerste bericht aan je familie.|Send the first message to your family.|Sende die erste Nachricht an deine Familie.|Envoyez le premier message à votre famille.|给家人发送第一条消息吧。
Vandaag|Today|Heute|Aujourd’hui|今天
Oud-lid|Former member|Ehemaliges Mitglied|Ancien membre|前成员
Familielid|Family member|Familienmitglied|Membre de la famille|家庭成员
Berichten laden lukt niet.|Loading messages failed.|Nachrichten konnten nicht geladen werden.|Impossible de charger les messages.|无法加载消息。
Dit bericht voor iedereen verwijderen?|Delete this message for everyone?|Diese Nachricht für alle löschen?|Supprimer ce message pour tout le monde ?|为所有人删除这条消息？
Bericht verwijderen lukt niet.|Deleting the message failed.|Die Nachricht konnte nicht gelöscht werden.|Impossible de supprimer le message.|无法删除消息。
Bericht versturen lukt niet. Je tekst is bewaard.|Sending failed. Your text has been kept.|Senden fehlgeschlagen. Dein Text bleibt erhalten.|L’envoi a échoué. Votre texte est conservé.|发送失败，您的文字已保留。
Welkom bij Thuisinventaris|Welcome to Thuisinventaris|Willkommen bei Thuisinventaris|Bienvenue dans Thuisinventaris|欢迎使用 Thuisinventaris
Stel de app in zoals jij wilt. Je kunt dit later aanpassen bij Instellingen.|Set up the app the way you like. You can change this later in Settings.|Richte die App so ein, wie du möchtest. Du kannst das später in den Einstellungen ändern.|Configurez l’application à votre goût. Vous pourrez la modifier plus tard dans Réglages.|按您的喜好设置应用，之后可在“设置”中更改。
Voornaam (optioneel)|First name (optional)|Vorname (optional)|Prénom (facultatif)|名字（可选）
Je familie ziet deze naam in de chat.|Your family sees this name in the chat.|Deine Familie sieht diesen Namen im Chat.|Votre famille voit ce prénom dans la discussion.|家人会在聊天中看到这个名字。
Verder|Continue|Weiter|Continuer|继续
Vorige|Back|Zurück|Précédent|上一步
Volgende|Next|Weiter|Suivant|下一步
Klaar|Done|Fertig|Terminé|完成
Aan de slag|Get started|Los geht’s|Commencer|开始使用
Uitleg overslaan|Skip the tour|Einführung überspringen|Passer la visite|跳过介绍
Je naam kon niet worden opgeslagen. Vul hem in bij Mijn profiel.|Your name could not be saved. Enter it under My profile.|Dein Name konnte nicht gespeichert werden. Trage ihn unter Mein Profil ein.|Votre prénom n’a pas pu être enregistré. Saisissez-le dans Mon profil.|无法保存您的名字，请在“我的资料”中填写。
Al je spullen bij elkaar|All your things together|Alle deine Sachen beisammen|Toutes vos affaires réunies|所有物品集中管理
Voeg voorwerpen toe op naam, met een barcode of als boek. Per voorwerp bewaar je foto's, de aankoopbon, garantie, waarde en aan wie je het hebt uitgeleend.|Add items by name, with a barcode or as a book. For each item you keep photos, the receipt, warranty, value and who you lent it to.|Füge Gegenstände per Name, Barcode oder als Buch hinzu. Zu jedem speicherst du Fotos, Kaufbeleg, Garantie, Wert und an wen du ihn verliehen hast.|Ajoutez des objets par nom, code-barres ou comme livre. Pour chacun, conservez photos, ticket de caisse, garantie, valeur et à qui vous l’avez prêté.|可按名称、条形码或图书添加物品。每件物品都可保存照片、小票、保修、价值以及借给了谁。
Scannen in plaats van typen|Scan instead of typing|Scannen statt tippen|Scanner au lieu de taper|扫描代替输入
Richt je camera op een barcode of ISBN. De app zoekt de gegevens op en vult ze in. Controleer ze altijd even.|Point your camera at a barcode or ISBN. The app looks up the details and fills them in. Always give them a quick check.|Richte deine Kamera auf einen Barcode oder eine ISBN. Die App sucht die Daten und trägt sie ein. Prüfe sie immer kurz.|Pointez votre caméra vers un code-barres ou un ISBN. L’application cherche les données et les remplit. Vérifiez-les toujours.|将相机对准条形码或 ISBN，应用会查找并填入信息，请务必核对。
Locaties en dozen|Locations and boxes|Orte und Kartons|Emplacements et cartons|位置和箱子
Geef elke kamer of kast een locatie. Maak bij Locaties ook dozen aan, druk de QR-code af en plak die op de doos. Eén scan toont wat erin zit.|Give every room or cabinet a location. Under Locations you can also create boxes, print the QR code and stick it on the box. One scan shows what is inside.|Gib jedem Raum oder Schrank einen Ort. Unter Orte legst du auch Kartons an, druckst den QR-Code und klebst ihn auf. Ein Scan zeigt, was drin ist.|Donnez un emplacement à chaque pièce ou armoire. Dans Emplacements, créez aussi des cartons, imprimez le code QR et collez-le. Un scan montre le contenu.|为每个房间或柜子设置位置。您还可以在“位置”中创建箱子、打印二维码并贴上，一扫即知内容。
Samen met je familie|Together with your family|Gemeinsam mit deiner Familie|Avec votre famille|与家人一起
Nodig huisgenoten uit bij Familie. Jullie delen dan dezelfde inventaris en boodschappenlijst. Met de ronde knop rechtsonder open je de familiechat.|Invite housemates under Family. You then share the same inventory and shopping list. The round button at the bottom right opens the family chat.|Lade Mitbewohner unter Familie ein. Ihr teilt dann dasselbe Inventar und dieselbe Einkaufsliste. Der runde Knopf unten rechts öffnet den Familienchat.|Invitez les membres du foyer dans Famille. Vous partagez alors le même inventaire et la même liste de courses. Le bouton rond en bas à droite ouvre la discussion familiale.|在“家庭”中邀请同住者，共享同一份物品清单和购物清单。点击右下角的圆形按钮可打开家庭聊天。
Bewaren, afdrukken en verdelen|Store, print and divide|Aufbewahren, drucken und teilen|Conserver, imprimer et partager|保存、打印和分割
Onderaan bij Spullen vind je herinneringen, een overzicht voor de verzekering, handleidingen, afdrukken en de prullenbak. Bij een erfenis of scheiding helpt Boedel verdelen om alles eerlijk te verdelen.|At the bottom of Items you will find reminders, an insurance overview, manuals, print and the bin. For an inheritance or divorce, Divide estate helps you share everything fairly.|Unten bei Gegenstände findest du Erinnerungen, eine Übersicht für die Versicherung, Anleitungen, Drucken und den Papierkorb. Bei Erbschaft oder Scheidung hilft Nachlass teilen, alles gerecht aufzuteilen.|En bas de la page Objets : rappels, récapitulatif pour l’assurance, modes d’emploi, impression et corbeille. En cas d’héritage ou de divorce, Partager les biens aide à tout répartir équitablement.|在“物品”页面底部可找到提醒、保险清单、说明书、打印和回收站。遇到继承或离婚时，“财产分割”可帮助公平分配。
Waarde zoeken|Find value|Wert suchen|Chercher la valeur|查询价值
Zoeken…|Searching…|Wird gesucht…|Recherche…|搜索中…
Waarde automatisch zoeken als ik niets invul|Look up the value automatically if I leave it empty|Wert automatisch suchen, wenn ich nichts eintrage|Chercher la valeur automatiquement si je ne saisis rien|未填写时自动查询价值
Zoeken in Google Shopping, eBay en Google…|Searching Google Shopping, eBay and Google…|Suche in Google Shopping, eBay und Google…|Recherche dans Google Shopping, eBay et Google…|正在搜索 Google 购物、eBay 和 Google…
Vul eerst een naam in.|Enter a name first.|Gib zuerst einen Namen ein.|Saisissez d’abord un nom.|请先输入名称。
Tweedehands|Second-hand|Gebraucht|D’occasion|二手
Nieuwprijs|Price when new|Neupreis|Prix neuf|全新价格
De tweedehandswaarde is ingevuld.|The second-hand value has been filled in.|Der Gebrauchtwert wurde eingetragen.|La valeur d’occasion a été saisie.|已填入二手价值。
De nieuwprijs is ingevuld. Tweedehands is je voorwerp meestal minder waard.|The price when new has been filled in. Second-hand, your item is usually worth less.|Der Neupreis wurde eingetragen. Gebraucht ist dein Gegenstand meist weniger wert.|Le prix neuf a été saisi. D’occasion, votre objet vaut généralement moins.|已填入全新价格，二手物品的价值通常更低。
Bekijk de gevonden prijzen|View the prices found|Gefundene Preise ansehen|Voir les prix trouvés|查看找到的价格
Schatting op basis van vraagprijzen. Controleer of de gevonden producten kloppen met jouw voorwerp.|Estimate based on asking prices. Check that the products found match your item.|Schätzung anhand von Angebotspreisen. Prüfe, ob die gefundenen Produkte zu deinem Gegenstand passen.|Estimation fondée sur des prix demandés. Vérifiez que les produits trouvés correspondent à votre objet.|根据标价估算，请核对找到的产品是否与您的物品一致。
Zoeken in Google en eBay is nog niet ingeschakeld. De uitleg staat in INSTELLEN.md.|Searching Google and eBay is not enabled yet. See INSTELLEN.md.|Die Suche in Google und eBay ist noch nicht aktiviert. Siehe INSTELLEN.md.|La recherche dans Google et eBay n’est pas encore activée. Voir INSTELLEN.md.|尚未启用 Google 和 eBay 搜索，说明见 INSTELLEN.md。
De sleutel voor het zoeken klopt niet. De beheerder moet SERPAPI_KEY in Supabase nakijken.|The search key is not correct. The administrator must check SERPAPI_KEY in Supabase.|Der Suchschlüssel stimmt nicht. Der Betreiber muss SERPAPI_KEY in Supabase prüfen.|La clé de recherche est incorrecte. L’administrateur doit vérifier SERPAPI_KEY dans Supabase.|搜索密钥不正确，管理员需检查 Supabase 中的 SERPAPI_KEY。
Het tegoed voor zoekopdrachten is op. Probeer het later opnieuw.|The search allowance has been used up. Try again later.|Das Suchkontingent ist aufgebraucht. Versuche es später erneut.|Le quota de recherches est épuisé. Réessayez plus tard.|搜索额度已用完，请稍后重试。
Je hebt vandaag het maximale aantal waarden opgezocht. Probeer het morgen opnieuw.|You have reached today’s maximum number of lookups. Try again tomorrow.|Du hast heute die maximale Anzahl Suchen erreicht. Versuche es morgen erneut.|Vous avez atteint le nombre maximal de recherches du jour. Réessayez demain.|您今天的查询次数已达上限，请明天再试。
Google en eBay zijn nu niet bereikbaar. Probeer het later opnieuw.|Google and eBay cannot be reached right now. Try again later.|Google und eBay sind gerade nicht erreichbar. Versuche es später erneut.|Google et eBay sont injoignables. Réessayez plus tard.|目前无法连接 Google 和 eBay，请稍后重试。
De gevonden waarde kon niet worden opgeslagen.|The value found could not be saved.|Der gefundene Wert konnte nicht gespeichert werden.|La valeur trouvée n’a pas pu être enregistrée.|无法保存找到的价值。
Probeer een andere zoekterm of een ander filter.|Try another search term or filter.|Versuche einen anderen Suchbegriff oder Filter.|Essayez un autre terme ou un autre filtre.|请尝试其他搜索词或筛选条件。
Op boodschappenlijst|Add to shopping list|Auf die Einkaufsliste|Ajouter aux courses|加入购物清单
Voorwerp naar de prullenbak verplaatst.|Item moved to the bin.|Gegenstand in den Papierkorb verschoben.|Objet placé dans la corbeille.|物品已移到回收站。
In de prullenbak liggen nog voorwerpen van deze locatie. Zet ze terug of verwijder ze definitief.|The bin still contains items from this location. Restore them or delete them permanently.|Im Papierkorb liegen noch Gegenstände von diesem Ort. Stelle sie wieder her oder lösche sie endgültig.|La corbeille contient encore des objets de cet emplacement. Restaurez-les ou supprimez-les définitivement.|回收站中仍有该位置的物品，请恢复或永久删除它们。
Gekocht op|Purchased on|Gekauft am|Acheté le|购买日期
Aankoopprijs per stuk (€)|Purchase price each (€)|Kaufpreis pro Stück (€)|Prix d’achat unitaire (€)|单件购买价 (€)
Aankoopprijs per stuk (EUR)|Purchase price each (EUR)|Kaufpreis pro Stück (EUR)|Prix d’achat unitaire (EUR)|单件购买价 (EUR)
Aankoopprijs per stuk|Purchase price each|Kaufpreis pro Stück|Prix d’achat unitaire|单件购买价
Garantie tot|Warranty until|Garantie bis|Garantie jusqu’au|保修至
Garantie na aankoop|Warranty after purchase|Garantie nach dem Kauf|Garantie après l’achat|购买后的保修期
Garantie|Warranty|Garantie|Garantie|保修
Foto's toevoegen (optioneel)|Add photos (optional)|Fotos hinzufügen (optional)|Ajouter des photos (facultatif)|添加照片（可选）
Aankoopbon toevoegen (optioneel)|Add receipt (optional)|Kaufbeleg hinzufügen (optional)|Ajouter le ticket de caisse (facultatif)|添加购物小票（可选）
Vul een geldige aankoopprijs in, bijvoorbeeld 12,50.|Enter a valid purchase price, for example 12.50.|Gib einen gültigen Kaufpreis ein, zum Beispiel 12,50.|Saisissez un prix d’achat valide, par exemple 12,50.|请输入有效的购买价，例如 12.50。
Bestanden opslaan…|Saving files…|Dateien werden gespeichert…|Enregistrement des fichiers…|正在保存文件…
Tonen|Show|Anzeigen|Afficher|显示
Sorteren|Sort|Sortieren|Trier|排序
Alle spullen|All items|Alle Gegenstände|Tous les objets|所有物品
Nieuwste eerst|Newest first|Neueste zuerst|Plus récents|最新优先
Naam (A–Z)|Name (A–Z)|Name (A–Z)|Nom (A–Z)|名称 (A–Z)
Hoogste waarde|Highest value|Höchster Wert|Valeur la plus haute|价值从高到低
Laagste waarde|Lowest value|Niedrigster Wert|Valeur la plus basse|价值从低到高
Eerst over de datum|Expiring first|Läuft zuerst ab|Expire en premier|最先到期
Zonder waarde|Without value|Ohne Wert|Sans valeur|没有价值
Zonder serienummer|Without serial number|Ohne Seriennummer|Sans numéro de série|没有序列号
Zonder foto|Without photo|Ohne Foto|Sans photo|没有照片
Zonder aankoopbon|Without receipt|Ohne Kaufbeleg|Sans ticket de caisse|没有购物小票
Met garantie|Under warranty|Mit Garantie|Sous garantie|保修期内
Herinneringen|Reminders|Erinnerungen|Rappels|提醒
Overzicht voor verzekering|Insurance overview|Übersicht für die Versicherung|Récapitulatif d’assurance|保险清单
Ontbrekende waarden zoeken|Find missing values|Fehlende Werte suchen|Chercher les valeurs manquantes|查询缺少的价值
Prullenbak|Bin|Papierkorb|Corbeille|回收站
Prullenbak legen|Empty bin|Papierkorb leeren|Vider la corbeille|清空回收站
Prullenbak legen?|Empty the bin?|Papierkorb leeren?|Vider la corbeille ?|清空回收站？
Alle voorwerpen hebben al een waarde.|All items already have a value.|Alle Gegenstände haben schon einen Wert.|Tous les objets ont déjà une valeur.|所有物品都已有价值。
Voeg eerst een voorwerp toe.|Add an item first.|Füge zuerst einen Gegenstand hinzu.|Ajoutez d’abord un objet.|请先添加物品。
Zoeken starten|Start searching|Suche starten|Lancer la recherche|开始查询
Je kunt per voorwerp 10 foto's bewaren.|You can keep 10 photos per item.|Du kannst pro Gegenstand 10 Fotos speichern.|Vous pouvez conserver 10 photos par objet.|每件物品最多保存 10 张照片。
Deze foto kan niet worden gelezen. Kies een JPG- of PNG-bestand.|This photo cannot be read. Choose a JPG or PNG file.|Dieses Foto kann nicht gelesen werden. Wähle eine JPG- oder PNG-Datei.|Cette photo est illisible. Choisissez un fichier JPG ou PNG.|无法读取该照片，请选择 JPG 或 PNG 文件。
Dit bestand kan niet worden gelezen. Kies een foto of een pdf.|This file cannot be read. Choose a photo or a PDF.|Diese Datei kann nicht gelesen werden. Wähle ein Foto oder eine PDF.|Ce fichier est illisible. Choisissez une photo ou un PDF.|无法读取该文件，请选择照片或 PDF。
Het bestand mag maximaal 20 MB zijn.|The file may be at most 20 MB.|Die Datei darf höchstens 20 MB groß sein.|Le fichier ne doit pas dépasser 20 Mo.|文件不能超过 20 MB。
De foto kon niet worden opgeslagen.|The photo could not be saved.|Das Foto konnte nicht gespeichert werden.|La photo n’a pas pu être enregistrée.|无法保存照片。
De bon kon niet worden opgeslagen.|The receipt could not be saved.|Der Beleg konnte nicht gespeichert werden.|Le ticket n’a pas pu être enregistré.|无法保存小票。
Foto toevoegen|Add photo|Foto hinzufügen|Ajouter une photo|添加照片
Foto's toevoegen|Add photos|Fotos hinzufügen|Ajouter des photos|添加照片
Aankoopbon|Receipt|Kaufbeleg|Ticket de caisse|购物小票
Bon toevoegen|Add receipt|Beleg hinzufügen|Ajouter un ticket|添加小票
Opslaan…|Saving…|Wird gespeichert…|Enregistrement…|正在保存…
Bon opgeslagen.|Receipt saved.|Beleg gespeichert.|Ticket enregistré.|小票已保存。
Foto opgeslagen.|Photo saved.|Foto gespeichert.|Photo enregistrée.|照片已保存。
Foto's opgeslagen.|Photos saved.|Fotos gespeichert.|Photos enregistrées.|照片已保存。
Foto|Photo|Foto|Photo|照片
Foto verwijderen|Delete photo|Foto löschen|Supprimer la photo|删除照片
De foto kan niet worden geladen. Probeer het opnieuw.|The photo cannot be loaded. Try again.|Das Foto kann nicht geladen werden. Versuche es erneut.|Impossible de charger la photo. Réessayez.|无法加载照片，请重试。
Deze foto definitief verwijderen?|Delete this photo permanently?|Dieses Foto endgültig löschen?|Supprimer définitivement cette photo ?|永久删除这张照片？
Deze bon definitief verwijderen?|Delete this receipt permanently?|Diesen Beleg endgültig löschen?|Supprimer définitivement ce ticket ?|永久删除这张小票？
Verwijderen lukt niet. Probeer het opnieuw.|Deleting failed. Try again.|Löschen fehlgeschlagen. Versuche es erneut.|La suppression a échoué. Réessayez.|删除失败，请重试。
Foto verwijderd.|Photo deleted.|Foto gelöscht.|Photo supprimée.|照片已删除。
Bon verwijderd.|Receipt deleted.|Beleg gelöscht.|Ticket supprimé.|小票已删除。
Dit onderdeel is nog niet ingeschakeld. De beheerder van deze app moet eerst het bestand 20261228_photos_and_reminders.sql uitvoeren in Supabase.|This feature is not enabled yet. The administrator of this app must first run 20261228_photos_and_reminders.sql in Supabase.|Diese Funktion ist noch nicht aktiviert. Der Betreiber dieser App muss zuerst die Datei 20261228_photos_and_reminders.sql in Supabase ausführen.|Cette fonction n’est pas encore activée. L’administrateur doit d’abord exécuter 20261228_photos_and_reminders.sql dans Supabase.|此功能尚未启用，管理员需先在 Supabase 中运行 20261228_photos_and_reminders.sql。
Over de datum|Expired|Abgelaufen|Périmé|已过期
Vervalt vandaag|Expires today|Läuft heute ab|Expire aujourd’hui|今天到期
Vervalt morgen|Expires tomorrow|Läuft morgen ab|Expire demain|明天到期
Garantie is verlopen|Warranty has ended|Garantie ist abgelaufen|Garantie expirée|保修已过期
Garantie eindigt vandaag|Warranty ends today|Garantie endet heute|La garantie se termine aujourd’hui|保修今天到期
Garantie eindigt morgen|Warranty ends tomorrow|Garantie endet morgen|La garantie se termine demain|保修明天到期
Bekijken|View|Ansehen|Voir|查看
Wat binnenkort je aandacht vraagt.|What needs your attention soon.|Was bald deine Aufmerksamkeit braucht.|Ce qui demande bientôt votre attention.|近期需要您留意的事项。
Houdbaarheid|Expiry|Haltbarkeit|Péremption|保质期
Niets vervalt binnen 30 dagen.|Nothing expires within 30 days.|In den nächsten 30 Tagen läuft nichts ab.|Rien n’expire dans les 30 jours.|30 天内没有到期物品。
Geen garantie eindigt binnen 60 dagen.|No warranty ends within 60 days.|In den nächsten 60 Tagen endet keine Garantie.|Aucune garantie ne se termine dans les 60 jours.|60 天内没有保修到期。
Niets is langer dan 30 dagen uitgeleend.|Nothing has been on loan for more than 30 days.|Nichts ist länger als 30 Tage verliehen.|Rien n’est prêté depuis plus de 30 jours.|没有借出超过 30 天的物品。
Wil je een seintje op je telefoon? Zet meldingen aan bij|Want an alert on your phone? Turn on notifications under|Möchtest du einen Hinweis auf dem Handy? Aktiviere Mitteilungen unter|Envie d’une alerte sur votre téléphone ? Activez les notifications dans|想在手机上收到提醒？请开启通知：
Overzicht voor de verzekering|Insurance overview|Übersicht für die Versicherung|Récapitulatif pour l’assurance|保险清单
Handig bij brand, inbraak of waterschade: alles op papier of als pdf.|Useful after fire, burglary or water damage: everything on paper or as a PDF.|Praktisch bei Brand, Einbruch oder Wasserschaden: alles auf Papier oder als PDF.|Utile en cas d’incendie, de cambriolage ou de dégât des eaux : tout sur papier ou en PDF.|遇到火灾、盗窃或水损时很有用：可打印或保存为 PDF。
Afdrukken of pdf maken|Print or make PDF|Drucken oder PDF erstellen|Imprimer ou créer un PDF|打印或生成 PDF
Totaal|Total|Gesamt|Total|合计
Nog aan te vullen|Still to complete|Noch zu ergänzen|À compléter|有待补充
Hoe completer de gegevens, hoe makkelijker je laat zien wat je had. Dit hoeft niet voor alles, begin met je duurste spullen.|The more complete the details, the easier it is to show what you owned. You don’t need this for everything; start with your most valuable items.|Je vollständiger die Angaben, desto leichter zeigst du, was du hattest. Das muss nicht für alles sein, beginne mit deinen teuersten Sachen.|Plus les données sont complètes, plus il est facile de montrer ce que vous possédiez. Commencez par vos objets les plus chers.|资料越完整，越容易证明您拥有的物品。不必全部补齐，可先从最贵重的开始。
Bewaar het overzicht ook buiten je huis, bijvoorbeeld in je e-mail. Je verzekeraar kan om de originele bonnen vragen.|Also keep the overview outside your home, for example in your email. Your insurer may ask for the original receipts.|Bewahre die Übersicht auch außerhalb deiner Wohnung auf, zum Beispiel in deinen E-Mails. Deine Versicherung kann die Originalbelege verlangen.|Conservez aussi ce récapitulatif hors de chez vous, par exemple dans vos e-mails. Votre assureur peut demander les tickets originaux.|请在家以外的地方也保存一份，例如电子邮箱。保险公司可能会要求提供原始小票。
Voeg eerst voorwerpen toe bij Spullen.|First add items under Items.|Füge zuerst unter Gegenstände etwas hinzu.|Ajoutez d’abord des objets dans Objets.|请先在“物品”中添加物品。
Gekocht|Purchased|Gekauft|Acheté|购买
Bon|Receipt|Beleg|Ticket|小票
Ja|Yes|Ja|Oui|有
De waarden zijn schattingen, ingevuld door de gebruikers.|The values are estimates, entered by the users.|Die Werte sind Schätzungen, von den Nutzern eingetragen.|Les valeurs sont des estimations saisies par les utilisateurs.|价值为用户填写的估算值。
Boodschappen|Shopping|Einkaufen|Courses|购物
Lijst|Shopping|Einkauf|Courses|购物
Eén lijst voor je hele familie.|One list for your whole family.|Eine Liste für deine ganze Familie.|Une seule liste pour toute la famille.|全家共用一份清单。
Wat heb je nodig?|What do you need?|Was brauchst du?|De quoi avez-vous besoin ?|需要买什么？
De lijst is leeg|The list is empty|Die Liste ist leer|La liste est vide|清单为空
Typ hierboven wat je nodig hebt. Bij Spullen zet je een voorwerp op de lijst via het menu met de drie puntjes.|Type above what you need. Under Items you can add an item to the list with the three-dot menu.|Gib oben ein, was du brauchst. Unter Gegenstände setzt du etwas über das Drei-Punkte-Menü auf die Liste.|Saisissez ci-dessus ce qu’il vous faut. Dans Objets, ajoutez un objet à la liste via le menu à trois points.|在上方输入所需物品。在“物品”中，可通过三点菜单加入清单。
Afgevinkte wissen|Clear checked items|Abgehakte entfernen|Effacer les articles cochés|清除已勾选
Dit staat al op de boodschappenlijst.|This is already on the shopping list.|Das steht schon auf der Einkaufsliste.|Cet article est déjà dans la liste.|购物清单中已有此项。
Op de boodschappenlijst gezet.|Added to the shopping list.|Auf die Einkaufsliste gesetzt.|Ajouté à la liste de courses.|已加入购物清单。
Na 30 dagen verdwijnen voorwerpen hier vanzelf, met hun foto's en bestanden.|After 30 days items disappear from here automatically, along with their photos and files.|Nach 30 Tagen verschwinden Gegenstände hier von selbst, samt Fotos und Dateien.|Après 30 jours, les objets disparaissent d’ici automatiquement, avec leurs photos et fichiers.|30 天后，物品及其照片和文件会自动删除。
De prullenbak is leeg|The bin is empty|Der Papierkorb ist leer|La corbeille est vide|回收站为空
De prullenbak is leeg.|The bin is empty.|Der Papierkorb ist leer.|La corbeille est vide.|回收站已清空。
Verwijder je een voorwerp, dan kun je het hier terugzetten.|If you delete an item, you can restore it here.|Löschst du einen Gegenstand, kannst du ihn hier wiederherstellen.|Si vous supprimez un objet, vous pouvez le restaurer ici.|删除的物品可以在这里恢复。
Terugzetten|Restore|Wiederherstellen|Restaurer|恢复
Terugzetten lukt niet. Ververs de pagina en probeer het opnieuw.|Restoring failed. Refresh the page and try again.|Wiederherstellen fehlgeschlagen. Lade die Seite neu und versuche es erneut.|La restauration a échoué. Actualisez la page et réessayez.|恢复失败，请刷新页面后重试。
Voorwerp teruggezet.|Item restored.|Gegenstand wiederhergestellt.|Objet restauré.|物品已恢复。
Definitief verwijderen?|Delete permanently?|Endgültig löschen?|Supprimer définitivement ?|永久删除？
Voorwerp definitief verwijderd.|Item permanently deleted.|Gegenstand endgültig gelöscht.|Objet définitivement supprimé.|物品已永久删除。
Alle voorwerpen in de prullenbak en hun bestanden zijn daarna niet meer terug te halen.|All items in the bin and their files can no longer be recovered after this.|Alle Gegenstände im Papierkorb und ihre Dateien lassen sich danach nicht mehr wiederherstellen.|Tous les objets de la corbeille et leurs fichiers seront ensuite irrécupérables.|回收站中的所有物品及其文件将无法恢复。
Meldingen|Notifications|Mitteilungen|Notifications|通知
Op een iPhone of iPad werken meldingen als de app op je beginscherm staat. Open deze site in Safari, tik op Delen, kies Zet op beginscherm en open de app daarna vanaf je beginscherm.|On an iPhone or iPad, notifications work when the app is on your Home Screen. Open this site in Safari, tap Share, choose Add to Home Screen and then open the app from your Home Screen.|Auf iPhone und iPad funktionieren Mitteilungen, wenn die App auf dem Home-Bildschirm liegt. Öffne diese Seite in Safari, tippe auf Teilen, wähle Zum Home-Bildschirm und öffne die App dann von dort.|Sur iPhone et iPad, les notifications fonctionnent si l’app est sur l’écran d’accueil. Ouvrez ce site dans Safari, touchez Partager, choisissez Sur l’écran d’accueil, puis ouvrez l’app depuis cet écran.|在 iPhone 或 iPad 上，需将应用添加到主屏幕才能接收通知。请用 Safari 打开本站，点击“共享”，选择“添加到主屏幕”，然后从主屏幕打开应用。
Deze browser ondersteunt geen meldingen.|This browser does not support notifications.|Dieser Browser unterstützt keine Mitteilungen.|Ce navigateur ne prend pas en charge les notifications.|此浏览器不支持通知。
Je hebt meldingen voor deze site geblokkeerd. Sta ze toe in de instellingen van je browser of telefoon en open de app opnieuw.|You have blocked notifications for this site. Allow them in your browser or phone settings and reopen the app.|Du hast Mitteilungen für diese Seite blockiert. Erlaube sie in den Einstellungen deines Browsers oder Handys und öffne die App erneut.|Vous avez bloqué les notifications de ce site. Autorisez-les dans les réglages de votre navigateur ou téléphone, puis rouvrez l’app.|您已阻止此网站的通知。请在浏览器或手机设置中允许，然后重新打开应用。
Meldingen zijn nog niet ingeschakeld. De uitleg voor de beheerder staat in INSTELLEN.md.|Notifications are not enabled yet. Instructions for the administrator are in INSTELLEN.md.|Mitteilungen sind noch nicht eingerichtet. Die Anleitung für den Betreiber steht in INSTELLEN.md.|Les notifications ne sont pas encore activées. Les explications pour l’administrateur sont dans INSTELLEN.md.|通知尚未启用，管理员说明见 INSTELLEN.md。
Meldingen op dit apparaat|Notifications on this device|Mitteilungen auf diesem Gerät|Notifications sur cet appareil|此设备上的通知
Ook als de app dicht is.|Even when the app is closed.|Auch wenn die App geschlossen ist.|Même quand l’app est fermée.|应用关闭时也会通知。
Chatberichten|Chat messages|Chatnachrichten|Messages de discussion|聊天消息
De afzender en het bericht staan in de melding.|The notification shows the sender and the message.|Absender und Nachricht stehen in der Mitteilung.|La notification affiche l’expéditeur et le message.|通知中会显示发送者和消息内容。
Bijna over de datum, einde van garantie en lang uitgeleend.|Nearly expired, end of warranty and long loans.|Bald abgelaufen, Garantieende und lange Verliehenes.|Bientôt périmé, fin de garantie et prêts de longue durée.|即将到期、保修到期和长期借出。
Testmelding sturen|Send test notification|Testmitteilung senden|Envoyer une notification de test|发送测试通知
Zonder toestemming kan de app geen meldingen sturen.|Without permission the app cannot send notifications.|Ohne Erlaubnis kann die App keine Mitteilungen senden.|Sans autorisation, l’app ne peut pas envoyer de notifications.|未经允许，应用无法发送通知。
Meldingen staan aan op dit apparaat.|Notifications are on for this device.|Mitteilungen sind auf diesem Gerät aktiviert.|Les notifications sont activées sur cet appareil.|此设备已开启通知。
Meldingen staan uit op dit apparaat.|Notifications are off for this device.|Mitteilungen sind auf diesem Gerät deaktiviert.|Les notifications sont désactivées sur cet appareil.|此设备已关闭通知。
Meldingen aanpassen lukt niet. Probeer het opnieuw.|Changing notifications failed. Try again.|Mitteilungen konnten nicht geändert werden. Versuche es erneut.|La modification des notifications a échoué. Réessayez.|更改通知设置失败，请重试。
Testmelding verstuurd.|Test notification sent.|Testmitteilung gesendet.|Notification de test envoyée.|测试通知已发送。
De testmelding kon niet worden verstuurd.|The test notification could not be sent.|Die Testmitteilung konnte nicht gesendet werden.|La notification de test n’a pas pu être envoyée.|无法发送测试通知。
Terug|Back|Zurück|Retour|返回
Uitgeleend|Lent out|Verliehen|Prêtés|已借出
Dit voorwerp is intussen teruggezet. Ververs de pagina.|This item has been restored in the meantime. Refresh the page.|Dieser Gegenstand wurde inzwischen wiederhergestellt. Lade die Seite neu.|Cet objet a été restauré entre-temps. Actualisez la page.|该物品已被恢复，请刷新页面。
`.trim().split("\n").map(function(line){const p=line.split("|");return [p[0],p.slice(1)];}));

/* Zinnen met een variabel deel. {1|a|b}: a bij precies één, anders b. */
const PATTERNS=[
[/^De uitnodiging komt van (.+)\.$/,["The invitation is from $1.","Die Einladung kommt von $1.","L’invitation vient de $1.","邀请来自 $1。"]],
[/^(\d+) prij(?:s|zen)$/,["$1 {1|price|prices}","$1 {1|Preis|Preise}","$1 prix","$1 个价格"]],
[/^Geen waarde gevonden voor (.+)\.$/,["No value found for $1.","Kein Wert für $1 gefunden.","Aucune valeur trouvée pour $1.","未找到 $1 的价值。"]],
[/^Waarde van (.+) ingevuld: (.+)$/,["Value of $1 filled in: $2","Wert von $1 eingetragen: $2","Valeur de $1 saisie : $2","已填入 $1 的价值：$2"]],
[/^(\d+) stuks?$/,["$1 {1|piece|pieces}","$1 Stück","$1 {1|pièce|pièces}","$1 件"]],
[/^(\d+) voorwerp(?:en)?$/,["$1 {1|item|items}","$1 {1|Gegenstand|Gegenstände}","$1 {1|objet|objets}","$1 件物品"]],
[/^(\d+) voorwerp(?:en)?, (\d+) stuks?$/,["$1 {1|item|items}, $2 {2|piece|pieces}","$1 {1|Gegenstand|Gegenstände}, $2 Stück","$1 {1|objet|objets}, $2 {2|pièce|pièces}","$1 种物品，共 $2 件"]],
[/^(\d+) voorwerp(?:en)?, aandeel (\d+)$/,["$1 {1|item|items}, share $2","$1 {1|Gegenstand|Gegenstände}, Anteil $2","$1 {1|objet|objets}, part $2","$1 件物品，份额 $2"]],
[/^(\d+) voorwerp(?:en)?, waarvan (\d+) uitgeleend\. Geschatte waarde (.+)\.$/,["$1 {1|item|items}, $2 lent out. Estimated value $3.","$1 {1|Gegenstand|Gegenstände}, davon $2 verliehen. Geschätzter Wert $3.","$1 {1|objet|objets}, dont $2 {2|prêté|prêtés}. Valeur estimée $3.","$1 件物品，其中 $2 件已借出。估计价值 $3。"]],
[/^(\d+) voorwerp(?:en)?\. Geschatte waarde (.+)\.$/,["$1 {1|item|items}. Estimated value $2.","$1 {1|Gegenstand|Gegenstände}. Geschätzter Wert $2.","$1 {1|objet|objets}. Valeur estimée $2.","$1 件物品。估计价值 $2。"]],
[/^Vervalt over (\d+) dag(?:en)?$/,["Expires in $1 {1|day|days}","Läuft in $1 {1|Tag|Tagen} ab","Expire dans $1 {1|jour|jours}","$1 天后过期"]],
[/^Uitgeleend aan (.+)$/,["Lent to $1","Verliehen an $1","Prêté à $1","已借给 $1"]],
[/^Acties voor (.+)$/,["Actions for $1","Aktionen für $1","Actions pour $1","$1 的操作"]],
[/^Aan wie leen je (.+) uit\?$/,["Who are you lending $1 to?","An wen verleihst du $1?","À qui prêtez-vous $1 ?","您要把 $1 借给谁？"]],
[/^(.+) wordt uit je inventaris gehaald, met de bijbehorende bestanden\.$/,["$1 will be removed from your inventory, along with its files.","$1 wird mit den zugehörigen Dateien aus deinem Inventar entfernt.","$1 sera retiré de votre inventaire, avec ses fichiers.","$1 及其文件将从清单中移除。"]],
[/^(.+) gaat naar de prullenbak\. Je kunt het 30 dagen lang terugzetten\.$/,["$1 will go to the bin. You can restore it for 30 days.","$1 kommt in den Papierkorb. Du kannst es 30 Tage lang wiederherstellen.","$1 ira dans la corbeille. Vous pourrez le restaurer pendant 30 jours.","$1 将移到回收站，30 天内可以恢复。"]],
[/^(.+) en de bijbehorende bestanden zijn daarna niet meer terug te halen\.$/,["$1 and its files can no longer be recovered after this.","$1 und die zugehörigen Dateien lassen sich danach nicht mehr wiederherstellen.","$1 et ses fichiers seront ensuite irrécupérables.","$1 及其文件将无法恢复。"]],
[/^(.+) van de lijst halen$/,["Remove $1 from the list","$1 von der Liste nehmen","Retirer $1 de la liste","从清单中移除 $1"]],
[/^(\d+) herinnering(?:en)?$/,["$1 {1|reminder|reminders}","$1 {1|Erinnerung|Erinnerungen}","$1 {1|rappel|rappels}","$1 条提醒"]],
[/^Garantie eindigt over (\d+) dagen$/,["Warranty ends in $1 days","Garantie endet in $1 Tagen","La garantie se termine dans $1 jours","保修 $1 天后到期"]],
[/^Al (\d+) dagen bij (.+)$/,["With $2 for $1 days","Seit $1 Tagen bei $2","Chez $2 depuis $1 jours","已在 $2 处 $1 天"]],
[/^Verlopen op (.+)$/,["Ended on $1","Abgelaufen am $1","Expirée le $1","已于 $1 到期"]],
[/^Tot en met (.+)$/,["Until $1","Bis einschließlich $1","Jusqu’au $1 inclus","至 $1"]],
[/^Nog (\d+) dag(?:en)?$/,["$1 {1|day|days} left","Noch $1 {1|Tag|Tage}","Encore $1 {1|jour|jours}","还剩 $1 天"]],
[/^(\d) jaar$/,["$1 {1|year|years}","$1 {1|Jahr|Jahre}","$1 {1|an|ans}","$1 年"]],
[/^Foto (\d+) van (\d+)$/,["Photo $1 of $2","Foto $1 von $2","Photo $1 sur $2","第 $1 张，共 $2 张"]],
[/^Foto (\d+) van (\d+) bekijken$/,["View photo $1 of $2","Foto $1 von $2 ansehen","Voir la photo $1 sur $2","查看第 $1 张照片，共 $2 张"]],
[/^Foto's laden, (\d+) van (\d+)$/,["Loading photos, $1 of $2","Fotos werden geladen, $1 von $2","Chargement des photos, $1 sur $2","正在加载照片，$1/$2"]],
[/^Het voorwerp is opgeslagen, maar: (.+)$/,["The item has been saved, but: $1","Der Gegenstand wurde gespeichert, aber: $1","L’objet est enregistré, mais : $1","物品已保存，但：$1"]],
[/^(\d+) voorwerp(?:en)? he(?:eft|bben) nog geen waarde\. De app zoekt .*$/,["$1 {1|item has|items have} no value yet. The app looks up the prices and fills in an estimate. You can look up 20 values per day.","$1 {1|Gegenstand hat|Gegenstände haben} noch keinen Wert. Die App sucht die Preise und trägt eine Schätzung ein. Du kannst pro Tag 20 Werte suchen lassen.","$1 {1|objet n’a|objets n’ont} pas encore de valeur. L’app cherche les prix et saisit une estimation. Vous pouvez chercher 20 valeurs par jour.","$1 件物品尚无价值。应用会查询价格并填入估算值，每天最多查询 20 次。"]],
[/^(\d+) van (\d+) opgezocht$/,["$1 of $2 looked up","$1 von $2 gesucht","$1 sur $2 recherchés","已查询 $1/$2"]],
[/^(\d+) waarden? ingevuld$/,["$1 {1|value|values} filled in","$1 {1|Wert|Werte} eingetragen","$1 {1|valeur saisie|valeurs saisies}","已填入 $1 个价值"]],
[/^Voor (\d+) voorwerp(?:en)? is niets gevonden\. .*$/,["Nothing was found for $1 {1|item|items}. Enter the brand and model for a better result.","Für $1 {1|Gegenstand|Gegenstände} wurde nichts gefunden. Gib Marke und Modell an, um bessere Ergebnisse zu erhalten.","Rien trouvé pour $1 {1|objet|objets}. Indiquez la marque et le modèle pour un meilleur résultat.","有 $1 件物品未找到结果，填写品牌和型号可获得更好的结果。"]],
[/^Totaal: (.+)$/,["Total: $1","Gesamt: $1","Total : $1","合计：$1"]],
[/^(.+) wordt uit je lijst gehaald\.$/,["$1 will be removed from your list.","$1 wird aus deiner Liste entfernt.","$1 sera retiré de votre liste.","$1 将从列表中移除。"]],
[/^Kies de nieuwe opslaglocatie voor (.+)\.$/,["Choose the new storage location for $1.","Wähle den neuen Lagerort für $1.","Choisissez le nouvel emplacement de $1.","为 $1 选择新的存放位置。"]],
[/^Er liggen nog (\d+) voorwerpen op deze locatie\.$/,["There are still $1 items at this location.","An diesem Ort liegen noch $1 Gegenstände.","Il reste $1 objets à cet emplacement.","该位置还有 $1 件物品。"]],
[/^Verloopt: (.+)$/,["Expires: $1","Läuft ab: $1","Expire le : $1","到期：$1"]],
[/^Laatste prijswaarneming: (.+)\.$/,["Latest price observation: $1.","Letzte Preisbeobachtung: $1.","Dernière observation : $1.","最近价格记录：$1。"]],
[/^Bron: (.+) ↗$/,["Source: $1 ↗","Quelle: $1 ↗","Source : $1 ↗","来源：$1 ↗"]],
[/^(ISBN-1[03]) gelezen\. Boekgegevens zoeken…$/,["$1 read. Looking up book details…","$1 gelesen. Buchdaten werden gesucht…","$1 lu. Recherche du livre…","已读取 $1，正在查找图书信息…"]],
[/^(.+) gelezen\. Productgegevens zoeken…$/,["$1 read. Looking up product details…","$1 gelesen. Produktdaten werden gesucht…","$1 lu. Recherche du produit…","已读取 $1，正在查找产品信息…"]],
[/^De code is gevonden via de ingebouwde scanner\. Gegevens worden verwerkt…$/,["The code was found with the built-in scanner. Processing…","Der Code wurde mit dem eingebauten Scanner gefunden. Wird verarbeitet…","Code trouvé avec le scanner intégré. Traitement…","内置扫描器已找到代码，正在处理…"]],
[/^De code is gevonden via (.+)\. Gegevens worden verwerkt…$/,["The code was found with $1. Processing…","Der Code wurde mit $1 gefunden. Wird verarbeitet…","Code trouvé avec $1. Traitement…","$1 已找到代码，正在处理…"]],
[/^Productgegevens gevonden via (.+)\. Controleer de ingevulde gegevens\.$/,["Product details found via $1. Check the details filled in.","Produktdaten über $1 gefunden. Prüfe die eingetragenen Daten.","Données trouvées via $1. Vérifiez les champs remplis.","已通过 $1 找到产品信息，请核对填入的内容。"]],
[/^Boekgegevens gevonden via (.+)\. Controleer titel, schrijver en uitgever\.$/,["Book details found via $1. Check the title, author and publisher.","Buchdaten über $1 gefunden. Prüfe Titel, Autor und Verlag.","Livre trouvé via $1. Vérifiez le titre, l’auteur et l’éditeur.","已通过 $1 找到图书信息，请核对书名、作者和出版社。"]],
[/^Afgedrukt op (.+)\. Geschatte waarden, ingevuld door de gebruikers\. Totaal verdeeld: (.+)\.$/,["Printed on $1. Estimated values, entered by the users. Total divided: $2.","Gedruckt am $1. Geschätzte Werte, von den Nutzern eingetragen. Insgesamt verteilt: $2.","Imprimé le $1. Valeurs estimées, saisies par les utilisateurs. Total réparti : $2.","打印日期：$1。估计价值由用户填写。已分配总额：$2。"]],
[/^Afgedrukt op (.+)$/,["Printed on $1","Gedruckt am $1","Imprimé le $1","打印日期：$1"]],
[/^Totale geschatte waarde: (.+)$/,["Total estimated value: $1","Geschätzter Gesamtwert: $1","Valeur totale estimée : $1","估计总价值：$1"]],
[/^Datum: (_+) Handtekening: (_+)$/,["Date: $1 Signature: $2","Datum: $1 Unterschrift: $2","Date : $1 Signature : $2","日期：$1 签名：$2"]],
[/^Recht op (.+)\. Betaalt (.+)$/,["Entitled to $1. Pays $2","Anspruch auf $1. Zahlt $2","A droit à $1. Paie $2","应得 $1，需支付 $2"]],
[/^Recht op (.+)\. Krijgt nog (.+)$/,["Entitled to $1. Still receives $2","Anspruch auf $1. Bekommt noch $2","A droit à $1. Reçoit encore $2","应得 $1，还应收到 $2"]],
[/^Recht op (.+)\. In balans$/,["Entitled to $1. Balanced","Anspruch auf $1. Ausgeglichen","A droit à $1. Équilibré","应得 $1，已平衡"]],
[/^Betaalt (.+)$/,["Pays $1","Zahlt $1","Paie $1","需支付 $1"]],
[/^Krijgt nog (.+)$/,["Still receives $1","Bekommt noch $1","Reçoit encore $1","还应收到 $1"]],
[/^(.+) betaalt (\S.*) aan (.+)\.$/,["$1 pays $2 to $3.","$1 zahlt $2 an $3.","$1 paie $2 à $3.","$1 向 $3 支付 $2。"]],
[/^(\d+) toegewezen voorwerp(?:en)? he(?:eft|bben) nog geen waarde en tel(?:t|len) als € 0\.$/,["$1 assigned {1|item has|items have} no value yet and {1|counts|count} as €0.","$1 {1|zugewiesener Gegenstand hat|zugewiesene Gegenstände haben} noch keinen Wert und {1|zählt|zählen} als 0 €.","$1 {1|objet attribué n’a|objets attribués n’ont} pas encore de valeur et {1|compte|comptent} pour 0 €.","$1 件已分配物品尚无价值，按 €0 计算。"]],
[/^(\d+) toegewezen voorwerp.* Vul de waarde in via Spullen, Bewerken\.$/,["$1 assigned {1|item has|items have} no value yet and {1|counts|count} as €0. Enter the value via Items, Edit.","$1 {1|zugewiesener Gegenstand hat|zugewiesene Gegenstände haben} noch keinen Wert und {1|zählt|zählen} als 0 €. Trage den Wert über Gegenstände, Bearbeiten ein.","$1 {1|objet attribué n’a|objets attribués n’ont} pas encore de valeur et {1|compte|comptent} pour 0 €. Saisissez la valeur via Objets, Modifier.","$1 件已分配物品尚无价值，按 €0 计算。请通过“物品”中的“编辑”填写价值。"]],
[/^De spullen van (.+) staan daarna weer op nog niet verdeeld\. De spullen zelf blijven bestaan\.$/,["The items of $1 will then be marked as not divided yet. The items themselves remain.","Die Gegenstände von $1 gelten danach wieder als noch nicht verteilt. Sie selbst bleiben erhalten.","Les objets de $1 redeviendront non attribués. Les objets eux-mêmes sont conservés.","$1 的物品将恢复为未分配状态，物品本身会保留。"]],
[/^De spullen uit (.+) blijven in je inventaris\. De QR-code op de doos werkt daarna niet meer\.$/,["The items from $1 stay in your inventory. The QR code on the box will no longer work.","Die Gegenstände aus $1 bleiben in deinem Inventar. Der QR-Code auf dem Karton funktioniert danach nicht mehr.","Les objets de $1 restent dans votre inventaire. Le code QR du carton ne fonctionnera plus.","$1 中的物品会保留在清单中，但箱子上的二维码将失效。"]],
[/^Zit nu in (.+)$/,["Now in $1","Jetzt in $1","Actuellement dans $1","目前在 $1"]],
[/^Stap (\d+) van (\d+)$/,["Step $1 of $2","Schritt $1 von $2","Étape $1 sur $2","第 $1 步，共 $2 步"]],
[/^Familiechat openen, (\d+) nieuwe? berichte?n?$/,["Open family chat, $1 new {1|message|messages}","Familienchat öffnen, $1 neue {1|Nachricht|Nachrichten}","Ouvrir la discussion familiale, $1 {1|nouveau message|nouveaux messages}","打开家庭聊天，$1 条新消息"]],
[/^(.+) gaat naar$/,["$1 goes to","$1 geht an","$1 va à","$1 归属"]],
[/^(.+) wijzigen$/,["Change $1","$1 ändern","Modifier $1","更改 $1"]],
[/^(.+) verwijderen$/,["Delete $1","$1 löschen","Supprimer $1","删除 $1"]]
];
