#!/usr/bin/env python3
"""
Example: How to send WhatsApp messages using the API
"""

import requests
import json

# Get this API_KEY from your .env file
API_KEY = "YOUR_API_KEY_HERE"
BASE_URL = "http://localhost:3000"

def send_private_message(number, message):
    """Send message to a private WhatsApp number"""
    url = f"{BASE_URL}/send"
    headers = {
        "Content-Type": "application/json",
        "x-api-key": API_KEY
    }
    data = {
        "number": number,
        "message": message
    }
    
    try:
        response = requests.post(url, headers=headers, json=data)
        response.raise_for_status()
        print("✅ Response:", response.json())
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"❌ Error: {e}")
        return None

def send_channel_message(channel_link, message):
    """Send message to a WhatsApp channel"""
    url = f"{BASE_URL}/channel/send"
    headers = {
        "Content-Type": "application/json",
        "x-api-key": API_KEY
    }
    data = {
        "link": channel_link,
        "message": message
    }
    
    try:
        response = requests.post(url, headers=headers, json=data)
        response.raise_for_status()
        print("✅ Response:", response.json())
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"❌ Error: {e}")
        return None

def check_number_on_whatsapp(number):
    """Check if a number is registered on WhatsApp"""
    url = f"{BASE_URL}/isOnWhatsApp"
    headers = {
        "Content-Type": "application/json",
        "x-api-key": API_KEY
    }
    data = {
        "number": number
    }
    
    try:
        response = requests.post(url, headers=headers, json=data)
        response.raise_for_status()
        result = response.json()
        print("✅ Response:", result)
        return result
    except requests.exceptions.RequestException as e:
        print(f"❌ Error: {e}")
        return None

def check_channel_role(channel_link):
    """Check your role in a channel (ADMIN/OWNER/SUBSCRIBER)"""
    url = f"{BASE_URL}/channel/check-role"
    headers = {
        "Content-Type": "application/json",
        "x-api-key": API_KEY
    }
    data = {
        "link": channel_link
    }
    
    try:
        response = requests.post(url, headers=headers, json=data)
        response.raise_for_status()
        result = response.json()
        print("✅ Response:", result)
        return result
    except requests.exceptions.RequestException as e:
        print(f"❌ Error: {e}")
        return None

# Example usage
if __name__ == "__main__":
    # Example 1: Send to private number
    send_private_message("+201001234567", "مرحبا! هذه رسالة من Python")
    
    # Example 2: Check if number exists
    check_number_on_whatsapp("+201001234567")
    
    # Example 3: Send to channel
    send_channel_message(
        "https://whatsapp.com/channel/0029VaXXXXXXX",
        "رسالة للقناة من Python"
    )
    
    # Example 4: Check channel role
    check_channel_role("https://whatsapp.com/channel/0029VaXXXXXXX")
