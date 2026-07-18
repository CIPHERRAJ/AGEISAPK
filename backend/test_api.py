import requests

permissions = [0] * 154

permissions[0] = 1
permissions[1] = 1
permissions[2] = 1

data = {
    "permissions": permissions
}

response = requests.post(
    "http://127.0.0.1:5000/predict",
    json=data
)

print("Status Code:", response.status_code)
print("Response:")
print(response.text)