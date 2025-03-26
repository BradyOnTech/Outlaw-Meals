#!/usr/bin/env python
"""
Simple script to test the API endpoints for the Outlaw Meal Prep application.
This script will make requests to the API endpoints and print the responses.
"""

import requests
import json
from pprint import pprint

# Base URL for the API
BASE_URL = 'http://localhost:8000/api'

def test_endpoint(endpoint, params=None):
    """Test an API endpoint and print the response."""
    url = f"{BASE_URL}/{endpoint}"
    print(f"\n\n{'='*80}")
    print(f"Testing endpoint: {url}")
    print(f"{'='*80}")
    
    try:
        response = requests.get(url, params=params)
        response.raise_for_status()  # Raise an exception for 4XX/5XX responses
        
        data = response.json()
        print(f"Status Code: {response.status_code}")
        print(f"Response Headers: {json.dumps(dict(response.headers), indent=2)}")
        print(f"Response Data:")
        
        # Format the response data for better readability
        if isinstance(data, list):
            print(f"Received {len(data)} items")
            if data:
                pprint(data[0])  # Print the first item as an example
                if len(data) > 1:
                    print(f"... and {len(data) - 1} more items")
        elif isinstance(data, dict):
            if 'results' in data and isinstance(data['results'], list):
                print(f"Pagination: count={data.get('count')}, next={data.get('next')}, previous={data.get('previous')}")
                if data['results']:
                    print(f"Received {len(data['results'])} items")
                    pprint(data['results'][0])  # Print the first item as an example
                    if len(data['results']) > 1:
                        print(f"... and {len(data['results']) - 1} more items")
                else:
                    print("No results found")
            else:
                pprint(data)
        else:
            pprint(data)
            
        return data
    except requests.exceptions.RequestException as e:
        print(f"Error: {e}")
        if hasattr(e, 'response') and e.response is not None:
            print(f"Status Code: {e.response.status_code}")
            try:
                error_data = e.response.json()
                print(f"Error Data: {json.dumps(error_data, indent=2)}")
            except ValueError:
                print(f"Error Content: {e.response.text}")
        return None

def main():
    """Run tests for all API endpoints."""
    print("Testing Outlaw Meal Prep API Endpoints")
    print("="*80)
    
    # Test meal categories endpoint
    test_endpoint('meal-categories/')
    
    # Test meals endpoint
    test_endpoint('meals/')
    
    # Test meals with filtering by category
    test_endpoint('meals/', {'categories__slug': 'keto'})
    
    # Test featured meals
    test_endpoint('meals/featured/')
    
    # Test customization categories
    test_endpoint('customization-categories/')
    
    # Test customization options
    test_endpoint('customization-options/')
    
    # Test customization options filtered by category
    test_endpoint('customization-options/', {'category__slug': 'protein'})
    
    # Test meal bases
    test_endpoint('meal-bases/')
    
    # Test meal plans
    test_endpoint('meal-plans/')
    
    # Test current meal plan
    test_endpoint('meal-plans/current/')
    
    print("\nAPI Testing Complete!")

if __name__ == '__main__':
    main()
