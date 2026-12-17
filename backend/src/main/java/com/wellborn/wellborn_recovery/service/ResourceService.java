package com.wellborn.wellborn_recovery.service;

import com.wellborn.wellborn_recovery.entity.Resource;
import com.wellborn.wellborn_recovery.repository.ResourceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ResourceService {

    @Autowired
    private ResourceRepository resourceRepository;

    public Resource saveResource(Resource resource) {
        return resourceRepository.save(resource);
    }

    public List<Resource> getAllResources() {
        return resourceRepository.findAll();
    }

    public Resource getResource(Long id) {
        return resourceRepository.findById(id).orElse(null);
    }

    public Resource updateResource(Long id, Resource resource) {
        Resource existing = resourceRepository.findById(id).orElse(null);

        if (existing != null) {
            existing.setTitle(resource.getTitle());
            existing.setCategory(resource.getCategory());
            existing.setDescription(resource.getDescription());
            existing.setLink(resource.getLink());

            return resourceRepository.save(existing);
        }

        return null;
    }

    public void deleteResource(Long id) {
        resourceRepository.deleteById(id);
    }
}