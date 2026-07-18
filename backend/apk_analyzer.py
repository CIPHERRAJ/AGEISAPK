from androguard.core.apk import APK

def extract_permissions(apk_path):
    apk = APK(apk_path)

    permissions = apk.get_permissions()

    return permissions


if __name__ == "__main__":
    apk_path = input("Enter APK file path: ")

    permissions = extract_permissions(apk_path)

    print("\nExtracted Permissions:\n")

    for permission in permissions:
        print(permission)